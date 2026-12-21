import Dexie from 'dexie'
import { cardioExerciseName, type CardioChoice } from '../domain/cardio'
import { insertEntry, mergeTemplate, moveEntry, reorderEntry } from '../domain/entries'
import { nameProblem, sameSettings, settingsOf, type ExerciseDetails } from '../domain/exercise'
import { ownName } from '../domain/history'
import { templateEntriesFrom, templateNameTaken } from '../domain/saveAsTemplate'
import type { TreadmillDetails } from '../domain/format'
import { findLast, type LastOptions } from '../domain/last'
import { bySetOrder, groupSets } from '../domain/sets'
import {
  YafaDB,
  type Exercise,
  type Settings,
  type SetValues,
  type StartWith,
  type Template,
  type TemplateEntry,
  type WatchSummary,
  type WeightEntry,
  type Workout,
  type WorkoutEntry,
  type WorkoutSet,
} from './schema'
import { DEFAULT_SETS, defaultSettings, seed } from './seed'

// All reads and writes go through this file. Screens never touch Dexie directly.

export const db = new YafaDB()

// Runs once, in the same transaction that creates the database (R9).
db.on('populate', () => seed(db))

const newId = (): string => crypto.randomUUID()

// ---------- Exercises (R1) ----------

export async function listExercises(): Promise<Exercise[]> {
  return db.exercises.orderBy('name').toArray()
}

export async function getExercise(id: string): Promise<Exercise | undefined> {
  return db.exercises.get(id)
}

export async function findExerciseByName(name: string): Promise<Exercise | undefined> {
  const key = name.trim().toLowerCase()
  return db.exercises.filter((e) => e.name.toLowerCase() === key).first()
}

/** Adds a new exercise, or returns the existing one with the same name (R1: stored once). */
export async function addExercise(input: Omit<Exercise, 'id' | 'updatedAt'>): Promise<Exercise> {
  return db.transaction('rw', db.exercises, async () => {
    const existing = await findExerciseByName(input.name)
    if (existing) return existing
    const exercise: Exercise = { ...input, name: input.name.trim(), id: newId(), updatedAt: Date.now() }
    await db.exercises.add(exercise)
    return exercise
  })
}

export async function updateExercise(
  id: string,
  patch: Partial<Omit<Exercise, 'id' | 'updatedAt'>>,
): Promise<void> {
  await db.exercises.update(id, { ...patch, updatedAt: Date.now() })
}

// ---------- Templates (R4 to R9) ----------

export async function listTemplates(): Promise<Template[]> {
  return db.templates.orderBy('name').toArray()
}

export async function getTemplate(id: string): Promise<Template | undefined> {
  return db.templates.get(id)
}

export async function createTemplate(name: string, entries: TemplateEntry[] = []): Promise<Template> {
  const template: Template = { id: newId(), name: name.trim(), entries, updatedAt: Date.now() }
  await db.templates.add(template)
  return template
}

/** Changes a template only. Recorded workouts hold their own copy and are not touched (R5). */
export async function updateTemplate(
  id: string,
  patch: Partial<Pick<Template, 'name' | 'entries'>>,
): Promise<void> {
  await db.templates.update(id, { ...patch, updatedAt: Date.now() })
}

/** Stops a save whose name is empty, taken or a cardio type (v2 R1). The panels say so before it gets here. */
function assertName(name: string, exercises: Exercise[], selfId: string): void {
  const twin = exercises.some((e) => e.id !== selfId && e.name.toLowerCase() === name.trim().toLowerCase())
  const problem = twin ? `Two exercises called ${name.trim()}` : nameProblem(name, exercises, selfId)
  if (problem) throw new Error(problem)
}

export interface TemplateEdit {
  name: string
  entries: TemplateEntry[]
  /** Name, type, body part and One side at a time belong to the exercise (R1), so they change everywhere it is used. */
  exerciseEdits: Record<string, Partial<Pick<Exercise, 'name' | 'type' | 'bodyPart' | 'oneSide'>>>
}

/**
 * Save template (R7): the name, the list and any exercise changes, in one
 * transaction. Pass no id to create a new template. Recorded workouts hold
 * their own copy and are not touched (R5).
 */
export async function saveTemplateEdit(id: string | undefined, edit: TemplateEdit): Promise<Template> {
  return db.transaction('rw', db.templates, db.exercises, async () => {
    const now = Date.now()
    for (const [exerciseId, patch] of Object.entries(edit.exerciseEdits)) {
      await db.exercises.update(exerciseId, { ...patch, ...(patch.name !== undefined ? { name: patch.name.trim() } : {}), updatedAt: now })
    }
    // Checked with every rename in place, so nothing is saved if two names clash (v2 R1).
    const all = await db.exercises.toArray()
    for (const [exerciseId, patch] of Object.entries(edit.exerciseEdits)) {
      if (patch.name !== undefined) assertName(patch.name, all, exerciseId)
    }
    const name = edit.name.trim()
    if (!id) return createTemplate(name, edit.entries)
    await db.templates.update(id, { name, entries: edit.entries, updatedAt: now })
    const saved = await db.templates.get(id)
    if (!saved) throw new Error(`Template ${id} not found`)
    return saved
  })
}

/** R6: "[name] copy", ready to edit. */
export async function duplicateTemplate(id: string): Promise<Template> {
  const source = await db.templates.get(id)
  if (!source) throw new Error(`Template ${id} not found`)
  return createTemplate(`${source.name} copy`, structuredClone(source.entries))
}

/**
 * Save as workout template (v2 R31): a new template from a workout. The workout
 * and its original template are only read (R8).
 */
export async function saveWorkoutAsTemplate(workoutId: string, name: string): Promise<Template> {
  return db.transaction('rw', db.templates, db.workouts, db.exercises, db.sets, async () => {
    const workout = await db.workouts.get(workoutId)
    if (!workout) throw new Error(`Workout ${workoutId} not found`)
    const names = (await db.templates.toArray()).map((t) => t.name)
    if (!name.trim()) throw new Error('Enter a name')
    if (templateNameTaken(name, names)) throw new Error(`Two templates called ${name.trim()}`)
    const sets = await db.sets.where('workoutId').equals(workoutId).toArray()
    const exercises = new Map((await db.exercises.toArray()).map((e) => [e.id, e]))
    return createTemplate(name, templateEntriesFrom(workout, sets, exercises))
  })
}

/** Deletes a template only. Recorded workouts are not touched (R5). */
export async function deleteTemplate(id: string): Promise<void> {
  await db.templates.delete(id)
}

// ---------- Workouts (R10, R16, R17) ----------

export const BLANK_WORKOUT_NAME = 'Blank workout'

/** The workout open in the log: being set up (draft) or started (active). */
export async function getActiveWorkout(): Promise<Workout | undefined> {
  return db.workouts.where('status').anyOf('draft', 'active').first()
}

export async function getWorkout(id: string): Promise<Workout | undefined> {
  return db.workouts.get(id)
}

function newWorkout(status: Workout['status'], template: Template | undefined, now: number): Workout {
  return {
    id: newId(),
    templateId: template?.id,
    templateName: template?.name ?? BLANK_WORKOUT_NAME,
    ...(template ? { name: template.name } : {}),
    status,
    // For a draft this is when it was opened; Start resets it.
    startedAt: now,
    watch: {},
    // A copy, so changes today never reach the template (R8).
    entries: structuredClone(template?.entries ?? []),
    updatedAt: now,
  }
}

/**
 * Starts a workout from a template (or blank) straight away, or starts the
 * one already open. Used by tests and any "start now" path.
 */
export async function startWorkout(templateId?: string, now = Date.now()): Promise<Workout> {
  return db.transaction('rw', db.workouts, db.templates, async () => {
    const open = await getActiveWorkout()
    if (open) {
      if (open.status === 'draft') return beginWorkout(open.id, now)
      return open
    }
    const template = templateId ? await db.templates.get(templateId) : undefined
    if (templateId && !template) throw new Error(`Template ${templateId} not found`)
    const workout = newWorkout('active', template, now)
    await db.workouts.add(workout)
    return workout
  })
}

/** A started workout with nothing saved this long ago goes back to set-up when the log opens. */
export const STALE_START_MS = 12 * 60 * 60 * 1000

/**
 * What the + button does (R10, R17; feedback round 1): resume the open
 * workout, or open a new one to set up, from the template used last time
 * (Blank workout if none yet). The timer does not run until Start.
 */
export async function openWorkout(now = Date.now()): Promise<Workout> {
  return db.transaction('rw', db.workouts, db.templates, db.sets, async () => {
    const open = await getActiveWorkout()
    if (open) {
      if (open.status === 'active' && now - open.startedAt > STALE_START_MS) {
        const saved = await db.sets.where('workoutId').equals(open.id).count()
        if (saved === 0) {
          const reset: Workout = { ...open, status: 'draft', startedAt: now, updatedAt: now }
          await db.workouts.put(reset)
          return reset
        }
      }
      return open
    }
    const templates = await db.templates.toArray()
    const lastUsed = templates
      .filter((t) => t.lastUsedAt !== undefined)
      .sort((a, b) => (b.lastUsedAt ?? 0) - (a.lastUsedAt ?? 0))[0]
    const workout = newWorkout('draft', lastUsed, now)
    await db.workouts.add(workout)
    return workout
  })
}

/** Start: the timer runs from now. Does nothing to a workout already started. */
export async function beginWorkout(id: string, now = Date.now()): Promise<Workout> {
  return db.transaction('rw', db.workouts, async () => {
    const workout = await db.workouts.get(id)
    if (!workout) throw new Error(`Workout ${id} not found`)
    if (workout.status !== 'draft') return workout
    const started: Workout = { ...workout, status: 'active', startedAt: now, updatedAt: now }
    await db.workouts.put(started)
    return started
  })
}

/**
 * The Template dropdown (R10): fills today's list from another template, or
 * empties it for Blank workout. Exercises that already have saved sets stay.
 */
export async function switchTemplate(workoutId: string, templateId: string | undefined): Promise<void> {
  await db.transaction('rw', db.workouts, db.templates, db.sets, async () => {
    const workout = await db.workouts.get(workoutId)
    if (!workout) throw new Error(`Workout ${workoutId} not found`)
    const template = templateId ? await db.templates.get(templateId) : undefined
    if (templateId && !template) throw new Error(`Template ${templateId} not found`)
    const sets = await db.sets.where('workoutId').equals(workoutId).toArray()
    const keep = new Set(sets.map((s) => s.exerciseId))
    await db.workouts.update(workoutId, {
      templateId: template?.id,
      templateName: template?.name ?? BLANK_WORKOUT_NAME,
      // A name the user typed stays (item 13).
      name: ownName(workout) ?? template?.name,
      entries: mergeTemplate(workout.entries, template?.entries ?? [], keep),
      updatedAt: Date.now(),
    })
  })
}

/** Adds an exercise to today's list, at the end of its section (R14). Already listed: no change. */
export async function addEntry(workoutId: string, exerciseId: string, section: WorkoutEntry['section']): Promise<void> {
  await db.transaction('rw', db.workouts, async () => {
    const workout = await db.workouts.get(workoutId)
    if (!workout) throw new Error(`Workout ${workoutId} not found`)
    if (workout.entries.some((e) => e.exerciseId === exerciseId)) return
    const entry: WorkoutEntry = { section, exerciseId, sets: DEFAULT_SETS[section] || 1, start: { kind: 'last' } }
    await db.workouts.update(workoutId, { entries: insertEntry(workout.entries, entry), updatedAt: Date.now() })
  })
}

// Changes to today's list name the exercise, not its position, and read the
// list inside the transaction, so quick taps never work from a stale copy.

/** Removes an exercise from today's list (R13), with any sets saved for it today. */
export async function removeEntry(workoutId: string, exerciseId: string): Promise<void> {
  await db.transaction('rw', db.workouts, db.sets, async () => {
    const workout = await db.workouts.get(workoutId)
    if (!workout) return
    await db.sets.where('workoutId').equals(workoutId).filter((s) => s.exerciseId === exerciseId).delete()
    await db.workouts.update(workoutId, {
      entries: workout.entries.filter((e) => e.exerciseId !== exerciseId),
      updatedAt: Date.now(),
    })
  })
}

/** Moves an exercise up or down within its section, for today only (R13). */
export async function moveWorkoutEntry(workoutId: string, exerciseId: string, dir: -1 | 1): Promise<void> {
  await db.transaction('rw', db.workouts, async () => {
    const workout = await db.workouts.get(workoutId)
    const index = workout?.entries.findIndex((e) => e.exerciseId === exerciseId) ?? -1
    if (!workout || index < 0) return
    await db.workouts.update(workoutId, { entries: moveEntry(workout.entries, index, dir), updatedAt: Date.now() })
  })
}

/** Drag and drop in the section editor: moves an exercise to another's place in its section (R13). */
export async function reorderWorkoutEntry(workoutId: string, fromId: string, toId: string): Promise<void> {
  await db.transaction('rw', db.workouts, async () => {
    const workout = await db.workouts.get(workoutId)
    if (!workout) return
    await db.workouts.update(workoutId, { entries: reorderEntry(workout.entries, fromId, toId), updatedAt: Date.now() })
  })
}

/** Changes one exercise in a workout's list, read inside the transaction. */
async function patchEntry(
  workoutId: string,
  exerciseId: string,
  patch: (e: WorkoutEntry) => WorkoutEntry,
): Promise<void> {
  await db.transaction('rw', db.workouts, async () => {
    const workout = await db.workouts.get(workoutId)
    if (!workout || !workout.entries.some((e) => e.exerciseId === exerciseId)) return
    await db.workouts.update(workoutId, {
      entries: workout.entries.map((e) => (e.exerciseId === exerciseId ? patch(e) : e)),
      updatedAt: Date.now(),
    })
  })
}

/**
 * Edit exercise from a workout (v2 R30), in one transaction. `details` belong to
 * the exercise and show everywhere it is used; `today` is this workout's copy and
 * never reaches the template (R8). Sets already saved keep their numbers, so the
 * type can't change and the sets can't go below them.
 */
export async function saveWorkoutExercise(
  workoutId: string,
  exerciseId: string,
  details: ExerciseDetails,
  today?: { sets: number; start: StartWith },
): Promise<void> {
  await db.transaction('rw', db.workouts, db.exercises, db.sets, async () => {
    const exercise = await db.exercises.get(exerciseId)
    if (!exercise) throw new Error(`Exercise ${exerciseId} not found`)
    const saved = await db.sets.where('workoutId').equals(workoutId).filter((s) => s.exerciseId === exerciseId).toArray()
    if (saved.length > 0 && details.type !== exercise.type) throw new Error('Type is locked while sets are saved')
    const name = details.name.trim()
    const changed = name !== exercise.name || !sameSettings(details, settingsOf(exercise))
    if (changed) {
      if (name !== exercise.name) assertName(name, await db.exercises.toArray(), exerciseId)
      await updateExercise(exerciseId, { ...details, name })
    }
    await patchEntry(workoutId, exerciseId, (e) => {
      const sets = today ? Math.max(today.sets, groupSets(saved).length, 1) : e.sets
      return {
        // More sets than before means it is not done yet, as with + Add set (R12).
        ...(sets > e.sets ? withoutDone(e) : e),
        ...(today ? { sets, start: today.start } : {}),
        ...(changed ? { edited: true as const } : {}),
      }
    })
  })
}

function withoutDone(e: WorkoutEntry): WorkoutEntry {
  const rest = { ...e }
  delete rest.done
  return rest
}

/** "+ Add set": how many sets are planned for an exercise today (R12). More sets means it is not done yet. */
export async function setPlannedSets(workoutId: string, exerciseId: string, sets: number): Promise<void> {
  await patchEntry(workoutId, exerciseId, (e) => ({ ...withoutDone(e), sets }))
}

/** Done in the set panel (R12): the exercise shows no next-set marker. */
export async function setEntryDone(workoutId: string, exerciseId: string, done: boolean): Promise<void> {
  await patchEntry(workoutId, exerciseId, (e) => (done ? { ...e, done: true } : withoutDone(e)))
}

/** The exercise note for this workout (R11, R12), saved as typed. Empty removes it. */
export async function setEntryNote(workoutId: string, exerciseId: string, note: string): Promise<void> {
  await patchEntry(workoutId, exerciseId, (e) => withNote(e, note))
}

function withNote(e: WorkoutEntry, note: string): WorkoutEntry {
  const rest = { ...e }
  delete rest.note
  return note.trim() ? { ...rest, note } : rest
}

export interface CardioInput {
  choice: CardioChoice
  /** stored miles */
  distance?: number
  seconds?: number
  /** From the treadmill's end screen (v2 R15). Kept for Treadmill only. */
  details?: TreadmillDetails
  /** The exercise note (v2 R15). Left out keeps the row's note; empty removes it. */
  note?: string
}

/**
 * Saves the cardio panel (R15). The choice decides which Cardio exercise the
 * row is, so "Last" comes from the last time of that type. Pass the row's
 * current exercise id to change it, or leave it out to add a row.
 */
export async function saveCardio(workoutId: string, input: CardioInput, rowExerciseId?: string): Promise<void> {
  const name = cardioExerciseName(input.choice)
  if (!name) throw new Error('Cardio needs a name')
  await db.transaction('rw', db.workouts, db.sets, db.exercises, async () => {
    const workout = await db.workouts.get(workoutId)
    if (!workout) throw new Error(`Workout ${workoutId} not found`)
    const exercise = await addExercise({ name, bodyPart: 'Full body', type: 'Cardio' })
    let entries = workout.entries
    const old = rowExerciseId ? entries.find((e) => e.exerciseId === rowExerciseId) : undefined
    if (old) {
      if (old.exerciseId !== exercise.id) {
        await db.sets.where('workoutId').equals(workoutId).filter((s) => s.exerciseId === old.exerciseId).delete()
        // Already listed under the new type? Keep one row.
        entries = entries.some((e) => e.exerciseId === exercise.id)
          ? entries.filter((e) => e !== old)
          : entries.map((e) => (e === old ? { ...e, exerciseId: exercise.id } : e))
      }
    } else if (!entries.some((e) => e.exerciseId === exercise.id)) {
      entries = insertEntry(entries, { section: 'Cardio', exerciseId: exercise.id, sets: 1, start: { kind: 'last' } })
    }
    if (input.note !== undefined) {
      const note = input.note
      entries = entries.map((e) => (e.exerciseId === exercise.id ? withNote(e, note) : e))
    }
    if (entries !== workout.entries) {
      await db.workouts.update(workoutId, { entries, updatedAt: Date.now() })
    }
    const existing = await db.sets
      .where('workoutId')
      .equals(workoutId)
      .filter((s) => s.exerciseId === exercise.id)
      .first()
    await saveSet({
      id: existing?.id,
      workoutId,
      exerciseId: exercise.id,
      setNo: 1,
      seconds: input.seconds,
      distance: input.distance,
      cardioKind: input.choice.kind,
      treadmillWorkout: input.choice.treadmillWorkout,
      cardioName: input.choice.kind === 'Other' ? name : undefined,
      ...(input.choice.kind === 'Treadmill' ? input.details : {}),
    })
  })
}

/** Changes the active workout's list for today only (R8, R13, R14). */
export async function updateWorkoutEntries(id: string, entries: WorkoutEntry[]): Promise<void> {
  await db.workouts.update(id, { entries, updatedAt: Date.now() })
}

/** R16: save with the optional Watch numbers. The template records when it was last used (R4). */
export async function finishWorkout(id: string, watch: WatchSummary, now = Date.now()): Promise<void> {
  await db.transaction('rw', db.workouts, db.templates, async () => {
    const workout = await db.workouts.get(id)
    if (!workout) throw new Error(`Workout ${id} not found`)
    await db.workouts.update(id, { status: 'done', endedAt: now, watch, updatedAt: now })
    if (workout.templateId) await db.templates.update(workout.templateId, { lastUsedAt: workout.startedAt })
  })
}

/** Discard workout (R16, feedback round 1): deletes an unsaved workout and its sets. Saved workouts are never discarded. */
export async function discardWorkout(id: string): Promise<void> {
  await db.transaction('rw', db.workouts, db.sets, async () => {
    const workout = await db.workouts.get(id)
    if (!workout || workout.status === 'done') return
    await db.sets.where('workoutId').equals(id).delete()
    await db.workouts.delete(id)
  })
}

/**
 * Delete workout (R20, feedback 2026-12-15): removes a saved workout and its
 * sets. The template's last use moves back to the workout before, if any.
 * A workout being recorded is never deleted here (Discard covers it).
 */
export async function deleteWorkout(id: string): Promise<void> {
  await db.transaction('rw', db.workouts, db.sets, db.templates, async () => {
    const workout = await db.workouts.get(id)
    if (!workout || workout.status !== 'done') return
    await db.sets.where('workoutId').equals(id).delete()
    await db.workouts.delete(id)
    const templateId = workout.templateId
    if (!templateId) return
    const template = await db.templates.get(templateId)
    if (!template) return
    const previous = await db.workouts
      .filter((w) => w.status === 'done' && w.templateId === templateId)
      .toArray()
    const lastUsedAt = previous.reduce<number | undefined>((m, w) => (m === undefined || w.startedAt > m ? w.startedAt : m), undefined)
    const updated = { ...template, lastUsedAt }
    if (lastUsedAt === undefined) delete updated.lastUsedAt
    await db.templates.put(updated)
  })
}

/** The workout's own name (R16, R20; item 11). Empty removes it. Never changes the template (R8). */
export async function setWorkoutName(id: string, name: string): Promise<void> {
  await db.workouts.update(id, { name: name.trim() || undefined, updatedAt: Date.now() })
}

/** Watch numbers can be fixed later from Past workout (R20). */
export async function updateWatch(id: string, watch: WatchSummary): Promise<void> {
  await db.workouts.update(id, { watch, updatedAt: Date.now() })
}

/** Finished workouts, newest first. */
export async function listFinishedWorkouts(): Promise<Workout[]> {
  const all = await db.workouts.orderBy('startedAt').reverse().toArray()
  return all.filter((w) => w.status === 'done')
}

// ---------- Sets (R12, R17) ----------

export type SaveSetInput = SetValues &
  Pick<WorkoutSet, 'workoutId' | 'exerciseId' | 'setNo'> &
  Partial<Pick<WorkoutSet, 'id' | 'side' | 'cardioKind' | 'treadmillWorkout' | 'cardioName'>> &
  TreadmillDetails

/** Saves one set as soon as it is entered (R17). Pass an id to overwrite a saved set. */
export async function saveSet(input: SaveSetInput, now = Date.now()): Promise<WorkoutSet> {
  return db.transaction('rw', db.sets, db.workouts, async () => {
    // A set saved before Start starts the workout then.
    const workout = await db.workouts.get(input.workoutId)
    if (workout?.status === 'draft') await beginWorkout(workout.id, now)
    const existing = input.id ? await db.sets.get(input.id) : undefined
    // A new set means the exercise is not done yet (R12); editing a saved set keeps Done.
    if (!existing && workout?.entries.some((e) => e.exerciseId === input.exerciseId && e.done)) {
      await db.workouts.update(workout.id, {
        entries: workout.entries.map((e) => (e.exerciseId === input.exerciseId ? withoutDone(e) : e)),
        updatedAt: now,
      })
    }
    const set: WorkoutSet = {
      ...input,
      id: existing?.id ?? newId(),
      savedAt: existing?.savedAt ?? now,
      updatedAt: now,
    }
    await db.sets.put(set)
    return set
  })
}

/**
 * Deletes a set and renumbers the later sets of that exercise. Deleting one
 * side of a one-side set (E1) keeps the other side, so nothing is renumbered.
 */
export async function deleteSet(id: string): Promise<void> {
  await db.transaction('rw', db.sets, async () => {
    const set = await db.sets.get(id)
    if (!set) return
    await db.sets.delete(id)
    const sameSet = await db.sets
      .where('workoutId')
      .equals(set.workoutId)
      .filter((s) => s.exerciseId === set.exerciseId && s.setNo === set.setNo)
      .count()
    if (sameSet > 0) return
    const later = await db.sets
      .where('workoutId')
      .equals(set.workoutId)
      .filter((s) => s.exerciseId === set.exerciseId && s.setNo > set.setNo)
      .toArray()
    const now = Date.now()
    await db.sets.bulkPut(later.map((s) => ({ ...s, setNo: s.setNo - 1, updatedAt: now })))
  })
}

/** All sets of a workout, in set order within each exercise (right before left, E1). */
export async function setsForWorkout(workoutId: string): Promise<WorkoutSet[]> {
  const sets = await db.sets.where('workoutId').equals(workoutId).toArray()
  return sets.sort(bySetOrder)
}

/** R2: the sets from the most recent finished workout that included this exercise. */
/** Sets of several workouts (History's exercise counts). */
export async function setsForWorkouts(workoutIds: readonly string[]): Promise<WorkoutSet[]> {
  return db.sets.where('workoutId').anyOf([...workoutIds]).toArray()
}

export async function lastSets(exerciseId: string, opts: LastOptions = {}): Promise<WorkoutSet[]> {
  return db.transaction('r', db.sets, db.workouts, async () => {
    const sets = await db.sets
      .where('[exerciseId+savedAt]')
      .between([exerciseId, Dexie.minKey], [exerciseId, Dexie.maxKey])
      .toArray()
    const ids = [...new Set(sets.map((s) => s.workoutId))]
    const workouts = await db.workouts.bulkGet(ids)
    const byId = new Map(workouts.filter((w) => w !== undefined).map((w) => [w.id, w]))
    return findLast(sets, byId, opts)
  })
}

/** "Last" for several exercises at once, keyed by exercise id. */
export async function lastSetsFor(
  exerciseIds: readonly string[],
  opts: LastOptions = {},
): Promise<Map<string, WorkoutSet[]>> {
  const unique = [...new Set(exerciseIds)]
  const results = await Promise.all(unique.map((id) => lastSets(id, opts)))
  return new Map(unique.map((id, i) => [id, results[i] ?? []]))
}

// ---------- Weight (R22) ----------

/** One entry per day. Saving again on the same day replaces it. */
export async function saveWeight(date: string, lb: number): Promise<WeightEntry> {
  return db.transaction('rw', db.weights, async () => {
    const existing = await db.weights.where('date').equals(date).first()
    const entry: WeightEntry = { id: existing?.id ?? newId(), date, lb, updatedAt: Date.now() }
    await db.weights.put(entry)
    return entry
  })
}

/** Newest first. */
export async function listWeights(): Promise<WeightEntry[]> {
  return db.weights.orderBy('date').reverse().toArray()
}

export async function deleteWeight(id: string): Promise<void> {
  await db.weights.delete(id)
}

// ---------- Settings and goals (R24, R25) ----------

export async function getSettings(): Promise<Settings> {
  // Defaults first, so a record saved before a setting existed still has it.
  return { ...defaultSettings(Date.now()), ...(await db.settings.get('settings')) }
}

export async function updateSettings(
  patch: Partial<Omit<Settings, 'id' | 'updatedAt'>>,
): Promise<void> {
  await db.transaction('rw', db.settings, async () => {
    const current = await getSettings()
    await db.settings.put({ ...current, ...patch, id: 'settings', updatedAt: Date.now() })
  })
}
