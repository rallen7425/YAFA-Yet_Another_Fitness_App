import Dexie from 'dexie'
import { findLast, type LastOptions } from '../domain/last'
import {
  YafaDB,
  type Exercise,
  type Settings,
  type SetValues,
  type Template,
  type TemplateEntry,
  type WatchSummary,
  type WeightEntry,
  type Workout,
  type WorkoutEntry,
  type WorkoutSet,
} from './schema'
import { defaultSettings, seed } from './seed'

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

/** R6: "[name] copy", ready to edit. */
export async function duplicateTemplate(id: string): Promise<Template> {
  const source = await db.templates.get(id)
  if (!source) throw new Error(`Template ${id} not found`)
  return createTemplate(`${source.name} copy`, structuredClone(source.entries))
}

/** Deletes a template only. Recorded workouts are not touched (R5). */
export async function deleteTemplate(id: string): Promise<void> {
  await db.templates.delete(id)
}

// ---------- Workouts (R10, R16, R17) ----------

export const BLANK_WORKOUT_NAME = 'Blank workout'

export async function getActiveWorkout(): Promise<Workout | undefined> {
  return db.workouts.where('status').equals('active').first()
}

export async function getWorkout(id: string): Promise<Workout | undefined> {
  return db.workouts.get(id)
}

/**
 * Starts a workout from a template (or blank), or resumes the one in progress.
 * The template's entries are copied, so changes today never reach the template (R8).
 */
export async function startWorkout(templateId?: string, now = Date.now()): Promise<Workout> {
  return db.transaction('rw', db.workouts, db.templates, async () => {
    const active = await getActiveWorkout()
    if (active) return active
    const template = templateId ? await db.templates.get(templateId) : undefined
    if (templateId && !template) throw new Error(`Template ${templateId} not found`)
    const workout: Workout = {
      id: newId(),
      templateId: template?.id,
      templateName: template?.name ?? BLANK_WORKOUT_NAME,
      status: 'active',
      startedAt: now,
      watch: {},
      entries: structuredClone(template?.entries ?? []),
      updatedAt: now,
    }
    await db.workouts.add(workout)
    if (template) await db.templates.update(template.id, { lastUsedAt: now })
    return workout
  })
}

/** Changes the active workout's list for today only (R8, R13, R14). */
export async function updateWorkoutEntries(id: string, entries: WorkoutEntry[]): Promise<void> {
  await db.workouts.update(id, { entries, updatedAt: Date.now() })
}

/** R16: save with the optional Watch numbers. */
export async function finishWorkout(id: string, watch: WatchSummary, now = Date.now()): Promise<void> {
  await db.workouts.update(id, { status: 'done', endedAt: now, watch, updatedAt: now })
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
  Partial<Pick<WorkoutSet, 'id' | 'cardioKind' | 'treadmillWorkout' | 'cardioName'>>

/** Saves one set as soon as it is entered (R17). Pass an id to overwrite a saved set. */
export async function saveSet(input: SaveSetInput, now = Date.now()): Promise<WorkoutSet> {
  return db.transaction('rw', db.sets, async () => {
    const existing = input.id ? await db.sets.get(input.id) : undefined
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

/** Deletes a set and renumbers the later sets of that exercise. */
export async function deleteSet(id: string): Promise<void> {
  await db.transaction('rw', db.sets, async () => {
    const set = await db.sets.get(id)
    if (!set) return
    await db.sets.delete(id)
    const later = await db.sets
      .where('workoutId')
      .equals(set.workoutId)
      .filter((s) => s.exerciseId === set.exerciseId && s.setNo > set.setNo)
      .toArray()
    const now = Date.now()
    await db.sets.bulkPut(later.map((s) => ({ ...s, setNo: s.setNo - 1, updatedAt: now })))
  })
}

/** All sets of a workout, in set order within each exercise. */
export async function setsForWorkout(workoutId: string): Promise<WorkoutSet[]> {
  const sets = await db.sets.where('workoutId').equals(workoutId).toArray()
  return sets.sort((a, b) => a.setNo - b.setNo)
}

/** R2: the sets from the most recent finished workout that included this exercise. */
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
  return (await db.settings.get('settings')) ?? defaultSettings(Date.now())
}

export async function updateSettings(
  patch: Partial<Omit<Settings, 'id' | 'updatedAt'>>,
): Promise<void> {
  await db.transaction('rw', db.settings, async () => {
    const current = await getSettings()
    await db.settings.put({ ...current, ...patch, id: 'settings', updatedAt: Date.now() })
  })
}
