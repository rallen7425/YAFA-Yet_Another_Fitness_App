import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { requestPersistentStorage } from './persist'
import * as repo from './repo'
import { db } from './repo'
import { STARTER_EXERCISES } from './seed'

const DAY = 86_400_000
const T0 = new Date(2026, 11, 1, 9).getTime()

beforeEach(async () => {
  db.close()
  await db.delete()
  await db.open()
})

async function templateByName(name: string) {
  const t = (await repo.listTemplates()).find((x) => x.name === name)
  if (!t) throw new Error(`no template ${name}`)
  return t
}

async function exerciseId(name: string) {
  const e = await repo.findExerciseByName(name)
  if (!e) throw new Error(`no exercise ${name}`)
  return e.id
}

async function exerciseById(id: string) {
  const e = await repo.getExercise(id)
  if (!e) throw new Error(`no exercise ${id}`)
  return e
}

describe('seed (R9)', () => {
  it('loads the two starter templates on first open', async () => {
    const names = (await repo.listTemplates()).map((t) => t.name)
    expect(names).toEqual(['Lower Body Strength', 'Upper Body Strength'])
  })

  it('gives strength 2 sets, warm-up 1 set, and no starting weight', async () => {
    for (const name of ['Upper Body Strength', 'Lower Body Strength']) {
      const t = await templateByName(name)
      for (const e of t.entries) {
        if (e.section === 'Strength') expect(e.sets).toBe(2)
        if (e.section === 'Warm-up') expect(e.sets).toBe(1)
        expect(e.start).toEqual({ kind: 'last' })
      }
    }
  })

  it('lists Upper Body Strength in Rick’s order', async () => {
    const t = await templateByName('Upper Body Strength')
    const names = await Promise.all(t.entries.map(async (e) => (await repo.getExercise(e.exerciseId))?.name))
    expect(names).toEqual([
      'Stretch', 'Jumping Jacks', 'High Knees', 'Push Ups', 'Plank', 'Side Plank',
      'Bend over DB Row', 'Bench Press', 'Overhead DB Press', 'Bicep Curls EZ Curl',
      'Bench Dips - Bodyweight', 'Treadmill - Hill Intervals',
    ])
    expect(t.entries.map((e) => e.section).filter((s, i, a) => a.indexOf(s) === i)).toEqual([
      'Warm-up', 'Strength', 'Cardio',
    ])
  })

  it('stores shared exercises once, used by both templates (R1)', async () => {
    expect(await db.exercises.count()).toBe(STARTER_EXERCISES.length)
    const upper = await templateByName('Upper Body Strength')
    const lower = await templateByName('Lower Body Strength')
    const plank = await exerciseId('Plank')
    expect(upper.entries.some((e) => e.exerciseId === plank)).toBe(true)
    expect(lower.entries.some((e) => e.exerciseId === plank)).toBe(true)
  })

  it('does not seed again when the app reopens', async () => {
    db.close()
    await db.open()
    expect(await db.templates.count()).toBe(2)
  })

  it('starts with lb, miles and a Sunday week', async () => {
    const s = await repo.getSettings()
    expect(s.units).toEqual({ weight: 'lb', distance: 'mi' })
    expect(s.weekStart).toBe(0)
  })
})

describe('"Last" across workouts (R2)', () => {
  it('shows the most recent time in any workout, even if skipped in the last session of the same template', async () => {
    const upper = await templateByName('Upper Body Strength')
    const lower = await templateByName('Lower Body Strength')
    const row = await exerciseId('Bend over DB Row')

    // Day 0: Upper, rows at 30 lb.
    const w1 = await repo.startWorkout(upper.id, T0)
    await repo.saveSet({ workoutId: w1.id, exerciseId: row, setNo: 1, weight: 30, reps: 12 }, T0)
    await repo.finishWorkout(w1.id, {}, T0 + 3600_000)

    // Day 2: Lower, with rows added for the day at 35 lb.
    const w2 = await repo.startWorkout(lower.id, T0 + 2 * DAY)
    await repo.saveSet({ workoutId: w2.id, exerciseId: row, setNo: 1, weight: 35, reps: 12 }, T0 + 2 * DAY)
    await repo.saveSet({ workoutId: w2.id, exerciseId: row, setNo: 2, weight: 35, reps: 10 }, T0 + 2 * DAY)
    await repo.finishWorkout(w2.id, {}, T0 + 2 * DAY + 3600_000)

    // Day 4: Upper again, rows skipped.
    const w3 = await repo.startWorkout(upper.id, T0 + 4 * DAY)
    await repo.finishWorkout(w3.id, {}, T0 + 4 * DAY + 3600_000)

    // Day 6: Upper. Last for rows is day 2, not the day-0 Upper session.
    const w4 = await repo.startWorkout(upper.id, T0 + 6 * DAY)
    const last = await repo.lastSets(row, { excludeWorkoutId: w4.id })
    expect(last.map((s) => [s.weight, s.reps])).toEqual([[35, 12], [35, 10]])
    expect(last[0]?.workoutId).toBe(w2.id)
  })
})

describe('workouts save as they go (R17)', () => {
  it('keeps saved sets and resumes the active workout after the app reopens', async () => {
    const upper = await templateByName('Upper Body Strength')
    const press = await exerciseId('Bench Press')
    const w = await repo.startWorkout(upper.id, T0)
    await repo.saveSet({ workoutId: w.id, exerciseId: press, setNo: 1, weight: 95, reps: 12 })
    await repo.saveSet({ workoutId: w.id, exerciseId: press, setNo: 2, weight: 95, reps: 10 })

    db.close()
    await db.open()

    const resumed = await repo.startWorkout(upper.id)
    expect(resumed.id).toBe(w.id)
    expect((await repo.setsForWorkout(w.id)).map((s) => s.reps)).toEqual([12, 10])
  })

  it('overwrites an edited set and renumbers after a delete (R12)', async () => {
    const w = await repo.startWorkout(undefined, T0)
    const press = await exerciseId('Bench Press')
    const s1 = await repo.saveSet({ workoutId: w.id, exerciseId: press, setNo: 1, weight: 95, reps: 12 })
    const s2 = await repo.saveSet({ workoutId: w.id, exerciseId: press, setNo: 2, weight: 95, reps: 10 })
    await repo.saveSet({ workoutId: w.id, exerciseId: press, setNo: 3, weight: 95, reps: 8 })
    await repo.saveSet({ ...s2, reps: 11 })
    await repo.deleteSet(s1.id)
    const sets = await repo.setsForWorkout(w.id)
    expect(sets.map((s) => [s.setNo, s.reps])).toEqual([[1, 11], [2, 8]])
  })
})

describe('templates never change recorded workouts (R5, R8)', () => {
  it('leaves a recorded workout unchanged when its template is edited or deleted', async () => {
    const upper = await templateByName('Upper Body Strength')
    const press = await exerciseId('Bench Press')
    const w = await repo.startWorkout(upper.id, T0)
    await repo.saveSet({ workoutId: w.id, exerciseId: press, setNo: 1, weight: 95, reps: 12 })
    await repo.finishWorkout(w.id, { minutes: 50, activeCal: 320, avgHr: 118 }, T0 + 3000_000)
    const before = await repo.getWorkout(w.id)
    const setsBefore = await repo.setsForWorkout(w.id)

    await repo.updateTemplate(upper.id, { name: 'Upper A', entries: upper.entries.slice(0, 2) })
    expect(await repo.getWorkout(w.id)).toEqual(before)

    await repo.deleteTemplate(upper.id)
    expect(await repo.getWorkout(w.id)).toEqual(before)
    expect(await repo.setsForWorkout(w.id)).toEqual(setsBefore)
    expect(before?.templateName).toBe('Upper Body Strength')
    expect(before?.entries).toHaveLength(12)
  })

  it('changing today’s list does not touch the template (R8)', async () => {
    const upper = await templateByName('Upper Body Strength')
    const w = await repo.startWorkout(upper.id, T0)
    await repo.updateWorkoutEntries(w.id, w.entries.slice(1))
    expect((await repo.getTemplate(upper.id))?.entries).toEqual(upper.entries)
  })

  it('records when a template was last used, once the workout is saved (R4)', async () => {
    const upper = await templateByName('Upper Body Strength')
    const w = await repo.startWorkout(upper.id, T0)
    expect((await repo.getTemplate(upper.id))?.lastUsedAt).toBeUndefined()
    await repo.finishWorkout(w.id, {}, T0 + 3600_000)
    expect((await repo.getTemplate(upper.id))?.lastUsedAt).toBe(T0)
  })

  it('duplicates as "[name] copy" (R6)', async () => {
    const upper = await templateByName('Upper Body Strength')
    const copy = await repo.duplicateTemplate(upper.id)
    expect(copy.name).toBe('Upper Body Strength copy')
    expect(copy.entries).toEqual(upper.entries)
    expect(copy.id).not.toBe(upper.id)
  })

  it('starts a blank workout with no entries', async () => {
    const w = await repo.startWorkout(undefined, T0)
    expect(w.templateName).toBe('Blank workout')
    expect(w.entries).toEqual([])
  })
})

describe('exercises, weight and settings', () => {
  it('returns the existing exercise for a name already stored (R1)', async () => {
    const plank = await exerciseId('Plank')
    const again = await repo.addExercise({ name: ' plank ', bodyPart: 'Other', type: 'Timed' })
    expect(again.id).toBe(plank)
    const lat = await repo.addExercise({ name: 'Lat Pulldown', bodyPart: 'Back', type: 'Weights' })
    expect((await repo.findExerciseByName('lat pulldown'))?.id).toBe(lat.id)
  })

  it('keeps one weight per day, newest first (R22)', async () => {
    await repo.saveWeight('2026-12-10', 201.4)
    await repo.saveWeight('2026-12-12', 200.2)
    await repo.saveWeight('2026-12-12', 199.8)
    expect((await repo.listWeights()).map((w) => [w.date, w.lb])).toEqual([
      ['2026-12-12', 199.8],
      ['2026-12-10', 201.4],
    ])
  })

  it('saves goal targets and the week start day (R24)', async () => {
    const s = await repo.getSettings()
    await repo.updateSettings({ weekStart: 1, goals: { ...s.goals, minutes: { target: 120, enabled: false } } })
    const after = await repo.getSettings()
    expect(after.weekStart).toBe(1)
    expect(after.goals.minutes).toEqual({ target: 120, enabled: false })
    expect(after.goals.workouts).toEqual(s.goals.workouts)
  })
})

describe('requestPersistentStorage (F2)', () => {
  it('asks once and reports the answer', async () => {
    let asked = 0
    const storage = { persisted: async () => false, persist: async () => (asked++, true) }
    expect(await requestPersistentStorage(storage)).toBe('persisted')
    expect(asked).toBe(1)
  })

  it('does not ask again when already kept', async () => {
    const storage = { persisted: async () => true, persist: async () => { throw new Error('should not ask') } }
    expect(await requestPersistentStorage(storage)).toBe('persisted')
  })

  it('reports unsupported browsers', async () => {
    expect(await requestPersistentStorage(undefined)).toBe('unsupported')
  })
})

describe('workout log actions (M2)', () => {
  it('+ starts from the template used last time, or Blank workout at first', async () => {
    const first = await repo.openWorkout(T0)
    expect(first.templateName).toBe('Blank workout')
    const lower = await templateByName('Lower Body Strength')
    await repo.switchTemplate(first.id, lower.id)
    const bench = await exerciseId('Goblet Squat')
    await repo.saveSet({ workoutId: first.id, exerciseId: bench, setNo: 1, weight: 30, reps: 10 })
    await repo.finishWorkout(first.id, {}, T0 + 3600_000)

    const next = await repo.openWorkout(T0 + DAY)
    expect(next.templateName).toBe('Lower Body Strength')
    expect(next.entries).toHaveLength(11)
  })

  it('+ opens a workout to set up, with no timer running until Start (feedback round 1)', async () => {
    const w = await repo.openWorkout(T0)
    expect(w.status).toBe('draft')
    // Opening again later, still not started: the same workout, still not started.
    const again = await repo.openWorkout(T0 + DAY)
    expect(again.id).toBe(w.id)
    expect(again.status).toBe('draft')

    await repo.beginWorkout(w.id, T0 + DAY + 60_000)
    const started = await repo.getWorkout(w.id)
    expect(started?.status).toBe('active')
    expect(started?.startedAt).toBe(T0 + DAY + 60_000)

    // + resumes the started workout and keeps its start time.
    const resumed = await repo.openWorkout(T0 + DAY + 2 * 3600_000)
    expect(resumed.id).toBe(w.id)
    expect(resumed.status).toBe('active')
    expect(resumed.startedAt).toBe(T0 + DAY + 60_000)
  })

  it('a workout started but left empty overnight goes back to set-up', async () => {
    const w = await repo.openWorkout(T0)
    await repo.beginWorkout(w.id, T0)
    const nextDay = await repo.openWorkout(T0 + DAY)
    expect(nextDay.id).toBe(w.id)
    expect(nextDay.status).toBe('draft')
    expect(nextDay.startedAt).toBe(T0 + DAY)
  })

  it('saving a set before Start starts the workout then', async () => {
    const w = await repo.openWorkout(T0)
    await repo.saveSet({ workoutId: w.id, exerciseId: await exerciseId('Plank'), setNo: 1, seconds: 45 }, T0 + 5 * 60_000)
    const after = await repo.getWorkout(w.id)
    expect(after?.status).toBe('active')
    expect(after?.startedAt).toBe(T0 + 5 * 60_000)
  })

  it('a workout not yet started never counts as Last', async () => {
    const w = await repo.openWorkout(T0)
    const plank = await exerciseId('Plank')
    expect(await repo.lastSets(plank)).toEqual([])
    expect((await repo.getWorkout(w.id))?.status).toBe('draft')
  })

  it('adds an exercise once, and removes it with its saved sets (R13, R14)', async () => {
    const w = await repo.openWorkout(T0)
    const plank = await exerciseId('Plank')
    await repo.addEntry(w.id, plank, 'Warm-up')
    await repo.addEntry(w.id, plank, 'Warm-up')
    expect((await repo.getWorkout(w.id))?.entries).toEqual([
      { section: 'Warm-up', exerciseId: plank, sets: 1, start: { kind: 'last' } },
    ])
    await repo.saveSet({ workoutId: w.id, exerciseId: plank, setNo: 1, seconds: 45 })
    await repo.removeEntry(w.id, plank)
    expect((await repo.getWorkout(w.id))?.entries).toEqual([])
    expect(await repo.setsForWorkout(w.id)).toEqual([])
  })

  it('moves and resizes by exercise, from the stored list (R12, R13)', async () => {
    const upper = await templateByName('Upper Body Strength')
    const w = await repo.startWorkout(upper.id, T0)
    const [stretch, jacks] = [await exerciseId('Stretch'), await exerciseId('Jumping Jacks')]
    // Two quick taps from the same screen state: remove, then move.
    await Promise.all([repo.removeEntry(w.id, stretch), repo.moveWorkoutEntry(w.id, await exerciseId('High Knees'), -1)])
    await repo.setPlannedSets(w.id, jacks, 3)
    const entries = (await repo.getWorkout(w.id))?.entries ?? []
    const names = await Promise.all(entries.slice(0, 3).map(async (e) => (await repo.getExercise(e.exerciseId))?.name))
    expect(names).toEqual(['High Knees', 'Jumping Jacks', 'Push Ups'])
    expect(entries.find((e) => e.exerciseId === jacks)?.sets).toBe(3)
  })

  it('cardio saves to the exercise for its type, and Last follows the type (R15)', async () => {
    const upper = await templateByName('Upper Body Strength')
    const w1 = await repo.startWorkout(upper.id, T0)
    const cardioIndex = w1.entries.findIndex((e) => e.section === 'Cardio')
    const startRow = w1.entries[cardioIndex]?.exerciseId
    await repo.saveCardio(w1.id, { choice: { kind: 'Treadmill', treadmillWorkout: 'Hill intervals' }, seconds: 1200, distance: 1.1 }, startRow)
    await repo.finishWorkout(w1.id, {}, T0 + 3600_000)

    const hill = await exerciseId('Treadmill - Hill Intervals')
    expect((await repo.getWorkout(w1.id))?.entries[cardioIndex]?.exerciseId).toBe(hill)
    expect((await repo.lastSets(hill)).map((s) => [s.seconds, s.distance, s.cardioKind])).toEqual([[1200, 1.1, 'Treadmill']])

    // Next time, switch the row to Bike: a different history, and the hill set is not carried over.
    const w2 = await repo.startWorkout(upper.id, T0 + DAY)
    await repo.saveCardio(w2.id, { choice: { kind: 'Treadmill', treadmillWorkout: 'Hill intervals' }, seconds: 600 }, hill)
    await repo.saveCardio(w2.id, { choice: { kind: 'Bike' }, seconds: 1800, distance: 6.5 }, hill)
    const sets = await repo.setsForWorkout(w2.id)
    const bike = await exerciseId('Bike')
    expect(sets.map((s) => [s.exerciseId, s.seconds])).toEqual([[bike, 1800]])
    expect((await repo.getExercise(bike))?.type).toBe('Cardio')

    // Adding cardio from "+ Add exercise" appends a new row.
    await repo.saveCardio(w2.id, { choice: { kind: 'Other', name: 'Rowing machine' }, seconds: 300 })
    const entries = (await repo.getWorkout(w2.id))?.entries ?? []
    expect(entries.filter((e) => e.section === 'Cardio')).toHaveLength(2)
  })

  it('keeps treadmill details and the note with the entry, and drops the details for another type (v2 R15)', async () => {
    const details = { inclineAvg: 4.7, inclineMax: 12, speedAvg: 2.8, speedMax: 3, elevationFt: 523 }
    const w = await repo.startWorkout(undefined, T0)
    await repo.saveCardio(w.id, { choice: { kind: 'Treadmill', treadmillWorkout: 'Hill intervals' }, seconds: 2580, distance: 2.01, details, note: 'Last 4 at 12%' })
    const hill = await exerciseId('Treadmill - Hill Intervals')
    expect((await repo.setsForWorkout(w.id))[0]).toMatchObject(details)
    expect((await repo.getWorkout(w.id))?.entries[0]?.note).toBe('Last 4 at 12%')

    // A number cleared later is really gone.
    await repo.saveCardio(w.id, { choice: { kind: 'Treadmill', treadmillWorkout: 'Hill intervals' }, seconds: 2580, details: { inclineAvg: 4.7 }, note: '' }, hill)
    expect((await repo.setsForWorkout(w.id))[0]?.elevationFt).toBeUndefined()
    expect((await repo.getWorkout(w.id))?.entries[0]).not.toHaveProperty('note')

    // Outdoor walk has no treadmill screen; the note goes with the row.
    await repo.saveCardio(w.id, { choice: { kind: 'Outdoor walk' }, seconds: 1200, details, note: 'Rain' }, hill)
    const sets = await repo.setsForWorkout(w.id)
    expect(sets).toHaveLength(1)
    expect(sets[0]).not.toHaveProperty('inclineAvg')
    expect((await repo.getWorkout(w.id))?.entries.map((e) => e.note)).toEqual(['Rain'])
  })

  it('looks up Last for many exercises at once', async () => {
    const w = await repo.startWorkout(undefined, T0)
    const plank = await exerciseId('Plank')
    await repo.saveSet({ workoutId: w.id, exerciseId: plank, setNo: 1, seconds: 45 })
    await repo.finishWorkout(w.id, {}, T0 + 60_000)
    const map = await repo.lastSetsFor([plank, await exerciseId('Stretch'), plank])
    expect(map.size).toBe(2)
    expect(map.get(plank)?.[0]?.seconds).toBe(45)
  })
})

describe('discard (R16, feedback round 1)', () => {
  it('deletes an open workout and its sets, and leaves no trace in Last or the template', async () => {
    const upper = await templateByName('Upper Body Strength')
    const press = await exerciseId('Bench Press')
    const kept = await repo.startWorkout(upper.id, T0)
    await repo.saveSet({ workoutId: kept.id, exerciseId: press, setNo: 1, weight: 90, reps: 10 })
    await repo.finishWorkout(kept.id, {}, T0 + 3600_000)

    const w = await repo.openWorkout(T0 + DAY)
    await repo.saveSet({ workoutId: w.id, exerciseId: press, setNo: 1, weight: 95, reps: 12 })
    await repo.discardWorkout(w.id)

    expect(await repo.getWorkout(w.id)).toBeUndefined()
    expect(await repo.setsForWorkout(w.id)).toEqual([])
    expect((await repo.lastSets(press)).map((s) => s.weight)).toEqual([90])
    expect((await repo.getTemplate(upper.id))?.lastUsedAt).toBe(T0)
    expect((await repo.openWorkout(T0 + DAY)).id).not.toBe(w.id)
  })

  it('never discards a saved workout', async () => {
    const w = await repo.startWorkout(undefined, T0)
    await repo.finishWorkout(w.id, {}, T0 + 60_000)
    await repo.discardWorkout(w.id)
    expect((await repo.getWorkout(w.id))?.status).toBe('done')
  })
})

describe('Workouts tab (M3)', () => {
  it('saves an edited template in one step, and the next workout uses it; past workouts stay as recorded (R5, R7, R8)', async () => {
    const upper = await templateByName('Upper Body Strength')
    const press = await exerciseId('Bench Press')
    const dips = await exerciseId('Bench Dips - Bodyweight')
    const past = await repo.startWorkout(upper.id, T0)
    await repo.saveSet({ workoutId: past.id, exerciseId: press, setNo: 1, weight: 95, reps: 12 })
    await repo.finishWorkout(past.id, {}, T0 + 3600_000)
    const pastBefore = await repo.getWorkout(past.id)

    const entries = upper.entries
      .filter((e) => e.section !== 'Warm-up')
      .map((e) => (e.exerciseId === press ? { ...e, sets: 3, start: { kind: 'value' as const, weight: 100 } } : e))
    await repo.saveTemplateEdit(upper.id, {
      name: 'Upper A',
      entries,
      exerciseEdits: { [dips]: { type: 'Assisted', bodyPart: 'Triceps' } },
    })

    const t = await repo.getTemplate(upper.id)
    expect(t?.name).toBe('Upper A')
    expect(t?.entries).toEqual(entries)
    expect((await repo.getExercise(dips))?.type).toBe('Assisted')

    const next = await repo.openWorkout(T0 + DAY)
    await repo.switchTemplate(next.id, upper.id)
    const nextEntries = (await repo.getWorkout(next.id))?.entries
    expect(nextEntries).toEqual(entries)
    expect(await repo.getWorkout(past.id)).toEqual(pastBefore)
  })

  it('creates a new template', async () => {
    const plank = await exerciseId('Plank')
    const t = await repo.saveTemplateEdit(undefined, {
      name: ' Core ',
      entries: [{ section: 'Strength', exerciseId: plank, sets: 3, start: { kind: 'last' } }],
      exerciseEdits: {},
    })
    expect((await repo.getTemplate(t.id))?.name).toBe('Core')
    expect((await repo.listTemplates()).map((x) => x.name)).toContain('Core')
  })

  it('Edit exercise changes the exercise everywhere and only this workout’s sets and start (v2 R30, R8)', async () => {
    const lower = await templateByName('Lower Body Strength')
    const squat = await exerciseId('Goblet Squat')
    const before = await repo.getTemplate(lower.id)
    const w = await repo.startWorkout(lower.id, T0)
    const ex = await exerciseById(squat)
    const start = { kind: 'value' as const, weight: 40, reps: 10 }
    const entry = async () => (await repo.getWorkout(w.id))?.entries.find((e) => e.exerciseId === squat)

    // Sets and Start with alone are normal use, not a change to the exercise (plan D2).
    await repo.setEntryDone(w.id, squat, true)
    await repo.saveWorkoutExercise(w.id, squat, { name: ex.name, type: ex.type, bodyPart: ex.bodyPart, oneSide: !!ex.oneSide }, { sets: 3, start })
    expect(await entry()).toMatchObject({ sets: 3, start })
    expect(await entry()).not.toHaveProperty('edited')
    expect((await entry())?.done).toBeFalsy()

    await repo.saveWorkoutExercise(w.id, squat, { name: ' Squat, heavy ', type: ex.type, bodyPart: ex.bodyPart, oneSide: true }, { sets: 3, start })
    expect(await repo.getExercise(squat)).toMatchObject({ name: 'Squat, heavy', oneSide: true })
    expect((await entry())?.edited).toBe(true)
    expect(await repo.getTemplate(lower.id)).toEqual(before)
  })

  it('Edit exercise keeps saved sets, locks the type and refuses a taken name, saving nothing (v2 R30)', async () => {
    const press = await exerciseId('Bench Press')
    const w = await repo.startWorkout((await templateByName('Upper Body Strength')).id, T0)
    await repo.saveSet({ workoutId: w.id, exerciseId: press, setNo: 1, side: 'R', weight: 95, reps: 12 })
    await repo.saveSet({ workoutId: w.id, exerciseId: press, setNo: 1, side: 'L', weight: 95, reps: 12 })
    await repo.saveSet({ workoutId: w.id, exerciseId: press, setNo: 2, side: 'R', weight: 95, reps: 12 })
    const ex = await exerciseById(press)
    const same = { name: ex.name, type: ex.type, bodyPart: ex.bodyPart, oneSide: !!ex.oneSide }
    const today = { sets: 1, start: { kind: 'last' as const } }

    // Both sides count once: two sets, not three.
    await repo.saveWorkoutExercise(w.id, press, same, today)
    const saved = await repo.getWorkout(w.id)
    expect(saved?.entries.find((e) => e.exerciseId === press)?.sets).toBe(2)

    await expect(repo.saveWorkoutExercise(w.id, press, { ...same, type: 'Timed' }, today)).rejects.toThrow('locked')
    await expect(repo.saveWorkoutExercise(w.id, press, { ...same, name: 'plank' }, { ...today, sets: 5 })).rejects.toThrow('Two exercises called plank')
    expect(await repo.getExercise(press)).toEqual(ex)
    expect(await repo.getWorkout(w.id)).toEqual(saved)
  })

  it('saves a workout as a new template, leaving the workout and its original as they were (v2 R31, R8)', async () => {
    const upper = await templateByName('Upper Body Strength')
    const press = await exerciseId('Bench Press')
    const w = await repo.startWorkout(upper.id, T0)
    for (const setNo of [1, 2, 3]) await repo.saveSet({ workoutId: w.id, exerciseId: press, setNo, weight: 95, reps: 12 })
    await repo.setEntryNote(w.id, press, 'Felt good')
    await repo.finishWorkout(w.id, {}, T0 + 60_000)
    const [workout, original] = [await repo.getWorkout(w.id), await repo.getTemplate(upper.id)]

    const t = await repo.saveWorkoutAsTemplate(w.id, ' Upper B ')
    expect((await repo.getTemplate(t.id))?.name).toBe('Upper B')
    expect(t.entries.map((e) => e.exerciseId)).toEqual(upper.entries.map((e) => e.exerciseId))
    expect(t.entries.find((e) => e.exerciseId === press)).toEqual({ section: 'Strength', exerciseId: press, sets: 3, start: { kind: 'last' } })
    expect(await repo.getWorkout(w.id)).toEqual(workout)
    expect(await repo.getTemplate(upper.id)).toEqual(original)

    await expect(repo.saveWorkoutAsTemplate(w.id, 'upper b')).rejects.toThrow('Two templates')
    await expect(repo.saveWorkoutAsTemplate(w.id, '  ')).rejects.toThrow('Enter a name')
    expect(await repo.listTemplates()).toHaveLength(3)
  })

  it('a template save refuses clashing names, and allows two that swap (v2 R1)', async () => {
    const [press, plank] = [await exerciseId('Bench Press'), await exerciseId('Plank')]
    const upper = await templateByName('Upper Body Strength')
    const of = async (id: string, name: string) => {
      const e = await exerciseById(id)
      return { name, type: e.type, bodyPart: e.bodyPart }
    }
    const edit = { name: upper.name, entries: upper.entries }
    await expect(repo.saveTemplateEdit(upper.id, { ...edit, name: 'X', exerciseEdits: { [press]: await of(press, 'PLANK') } })).rejects.toThrow()
    expect((await repo.getTemplate(upper.id))?.name).toBe('Upper Body Strength')
    expect((await repo.getExercise(press))?.name).toBe('Bench Press')

    await repo.saveTemplateEdit(upper.id, { ...edit, exerciseEdits: { [press]: await of(press, 'Plank'), [plank]: await of(plank, 'Bench Press') } })
    expect((await repo.getExercise(press))?.name).toBe('Plank')
  })

  it('drags an exercise within a section of today’s list', async () => {
    const upper = await templateByName('Upper Body Strength')
    const w = await repo.startWorkout(upper.id, T0)
    await repo.reorderWorkoutEntry(w.id, await exerciseId('Side Plank'), await exerciseId('Stretch'))
    const first = (await repo.getWorkout(w.id))?.entries[0]?.exerciseId
    expect(first).toBe(await exerciseId('Side Plank'))
  })
})

describe('History and Past workout (M4)', () => {
  async function recordBench(day: number, weight: number, watch = {}) {
    const upper = await templateByName('Upper Body Strength')
    const bench = await exerciseId('Bench Press')
    const at = T0 + day * DAY
    const w = await repo.startWorkout(upper.id, at)
    await repo.saveSet({ workoutId: w.id, exerciseId: bench, setNo: 1, weight, reps: 10 }, at)
    await repo.finishWorkout(w.id, watch, at + 3600_000)
    return w
  }

  it('Past workout: Last is the session before it, not a later one (R20)', async () => {
    const bench = await exerciseId('Bench Press')
    await recordBench(0, 90)
    const middle = await recordBench(2, 95)
    await recordBench(4, 100)
    const last = await repo.lastSetsFor([bench], { excludeWorkoutId: middle.id, before: middle.startedAt })
    expect(last.get(bench)?.map((s) => s.weight)).toEqual([90])
  })

  it('editing a set in a saved workout keeps it saved, with its times (R20)', async () => {
    const w = await recordBench(0, 90, { minutes: 50 })
    const [set] = await repo.setsForWorkout(w.id)
    if (!set) throw new Error('no set')
    await repo.saveSet({ ...set, weight: 95 }, T0 + 5 * DAY)
    const after = await repo.getWorkout(w.id)
    expect(after?.status).toBe('done')
    expect(after?.startedAt).toBe(w.startedAt)
    expect(after?.endedAt).toBe(T0 + 3600_000)
    expect((await repo.setsForWorkout(w.id)).map((s) => s.weight)).toEqual([95])
  })

  it('reads the sets of many workouts at once, for History’s exercise counts', async () => {
    const a = await recordBench(0, 90)
    const b = await recordBench(2, 95)
    const sets = await repo.setsForWorkouts([a.id, b.id])
    expect(new Set(sets.map((s) => s.workoutId))).toEqual(new Set([a.id, b.id]))
  })
})

describe('feedback round 2 (items 1, 3, 4, 6)', () => {
  async function recordBench(day: number, weight: number) {
    const upper = await templateByName('Upper Body Strength')
    const bench = await exerciseId('Bench Press')
    const at = T0 + day * DAY
    const w = await repo.startWorkout(upper.id, at)
    await repo.saveSet({ workoutId: w.id, exerciseId: bench, setNo: 1, weight, reps: 10 }, at)
    await repo.finishWorkout(w.id, {}, at + 3600_000)
    return w
  }

  it('Delete workout removes it and its sets; Last falls back to the session before (R20)', async () => {
    const bench = await exerciseId('Bench Press')
    await recordBench(0, 90)
    const second = await recordBench(2, 95)
    await repo.deleteWorkout(second.id)
    expect(await repo.getWorkout(second.id)).toBeUndefined()
    expect(await repo.setsForWorkout(second.id)).toEqual([])
    expect((await repo.lastSets(bench)).map((s) => s.weight)).toEqual([90])
    expect((await repo.listFinishedWorkouts()).length).toBe(1)
  })

  it('Delete workout moves the template’s last use back to the workout before', async () => {
    const first = await recordBench(0, 90)
    const second = await recordBench(2, 95)
    await repo.deleteWorkout(second.id)
    expect((await templateByName('Upper Body Strength')).lastUsedAt).toBe(first.startedAt)
    await repo.deleteWorkout(first.id)
    expect((await templateByName('Upper Body Strength')).lastUsedAt).toBeUndefined()
  })

  it('Delete workout never removes the workout being recorded', async () => {
    const w = await repo.startWorkout(undefined, T0)
    await repo.deleteWorkout(w.id)
    expect(await repo.getWorkout(w.id)).toBeDefined()
  })

  it('Done marks an exercise for today; a new set or Add set clears it (R12)', async () => {
    const upper = await templateByName('Upper Body Strength')
    const bench = await exerciseId('Bench Press')
    const w = await repo.startWorkout(upper.id, T0)
    const entry = async () => (await repo.getWorkout(w.id))?.entries.find((e) => e.exerciseId === bench)
    expect((await entry())?.done).toBeUndefined()
    await repo.setEntryDone(w.id, bench, true)
    expect((await entry())?.done).toBe(true)
    await repo.saveSet({ workoutId: w.id, exerciseId: bench, setNo: 1, weight: 95, reps: 10 }, T0)
    expect((await entry())?.done).toBeFalsy()
    await repo.setEntryDone(w.id, bench, true)
    // Editing a saved set keeps Done.
    const [set] = await repo.setsForWorkout(w.id)
    if (!set) throw new Error('no set')
    await repo.saveSet({ ...set, reps: 11 }, T0)
    expect((await entry())?.done).toBe(true)
    await repo.setPlannedSets(w.id, bench, 3)
    expect((await entry())?.done).toBeFalsy()
  })

  it('saves an exercise note as typed, and an empty note removes it (R11, R28)', async () => {
    const upper = await templateByName('Upper Body Strength')
    const bench = await exerciseId('Bench Press')
    const w = await repo.startWorkout(upper.id, T0)
    const entry = async () => (await repo.getWorkout(w.id))?.entries.find((e) => e.exerciseId === bench)
    await repo.setEntryNote(w.id, bench, 'Seat on 4. ')
    expect((await entry())?.note).toBe('Seat on 4. ')
    await repo.setEntryNote(w.id, bench, '')
    expect((await entry())?.note).toBeUndefined()
    // The template never gets the note (R8).
    expect((await templateByName('Upper Body Strength')).entries.some((e) => 'note' in e)).toBe(false)
  })

  it('old entries with no done or note read as not done and no note', async () => {
    const upper = await templateByName('Upper Body Strength')
    const w = await repo.startWorkout(upper.id, T0)
    const e = (await repo.getWorkout(w.id))?.entries[0]
    expect(e?.done ?? false).toBe(false)
    expect(e?.note ?? '').toBe('')
  })

  it('deletes a weight entry (R22)', async () => {
    const e = await repo.saveWeight('2026-12-15', 214.6)
    await repo.deleteWeight(e.id)
    expect(await repo.listWeights()).toEqual([])
  })
})

describe('Past workout Edit (R20, item 9)', () => {
  async function recordBench(day: number, weight: number) {
    const upper = await templateByName('Upper Body Strength')
    const bench = await exerciseId('Bench Press')
    const at = T0 + day * DAY
    const w = await repo.startWorkout(upper.id, at)
    await repo.saveSet({ workoutId: w.id, exerciseId: bench, setNo: 1, weight, reps: 10 }, at)
    await repo.finishWorkout(w.id, {}, at + 3600_000)
    return w
  }

  it('removing an exercise from a saved workout deletes its sets; Last falls back; the workout stays saved; the template is unchanged (R8)', async () => {
    const bench = await exerciseId('Bench Press')
    const press = await exerciseId('Overhead DB Press')
    const before = structuredClone(await templateByName('Upper Body Strength'))
    await recordBench(0, 90)
    const second = await recordBench(2, 95)

    await repo.removeEntry(second.id, bench)
    await repo.removeEntry(second.id, press)
    const after = await repo.getWorkout(second.id)
    expect(after?.status).toBe('done')
    expect(after?.entries.some((e) => e.exerciseId === bench || e.exerciseId === press)).toBe(false)
    expect(await repo.setsForWorkout(second.id)).toEqual([])
    expect((await repo.lastSets(bench)).map((s) => s.weight)).toEqual([90])

    await repo.addEntry(second.id, press, 'Strength')
    expect((await repo.getWorkout(second.id))?.entries.some((e) => e.exerciseId === press)).toBe(true)
    const template = await templateByName('Upper Body Strength')
    expect(template.entries).toEqual(before.entries)
  })
})

describe('one side at a time (E1)', () => {
  it('old exercises and sets read unchanged, with no side', async () => {
    const bench = await repo.getExercise(await exerciseId('Bench Press'))
    expect(bench?.oneSide).toBeUndefined()
    const w = await repo.startWorkout(undefined, T0)
    const s = await repo.saveSet({ workoutId: w.id, exerciseId: bench?.id ?? '', setNo: 1, weight: 95, reps: 10 })
    expect(s.side).toBeUndefined()
  })

  it('switches an exercise on and saves each side; deleting one side keeps the other and does not renumber', async () => {
    const plank = await exerciseId('Plank')
    await repo.updateExercise(plank, { oneSide: true })
    expect((await repo.getExercise(plank))?.oneSide).toBe(true)
    const w = await repo.startWorkout(undefined, T0)
    const save = (setNo: number, side: 'R' | 'L', seconds: number) =>
      repo.saveSet({ workoutId: w.id, exerciseId: plank, setNo, side, seconds })
    // Saved out of order on purpose: the list still comes back right before left.
    const l1 = await save(1, 'L', 25)
    await save(1, 'R', 20)
    await save(2, 'R', 30)
    await save(2, 'L', 30)
    expect((await repo.setsForWorkout(w.id)).map((s) => `${s.setNo}${s.side}`)).toEqual(['1R', '1L', '2R', '2L'])

    await repo.deleteSet(l1.id)
    expect((await repo.setsForWorkout(w.id)).map((s) => `${s.setNo}${s.side}`)).toEqual(['1R', '2R', '2L'])
    // The last side of set 1 goes: set 2 becomes set 1.
    const r1 = (await repo.setsForWorkout(w.id))[0]
    await repo.deleteSet(r1?.id ?? '')
    expect((await repo.setsForWorkout(w.id)).map((s) => `${s.setNo}${s.side}`)).toEqual(['1R', '1L'])
  })
})

describe('workout name (R16, R20, R28; item 11)', () => {
  it('a new workout takes the template name; Blank workout has none; the dropdown follows', async () => {
    const lower = await templateByName('Lower Body Strength')
    const w = await repo.openWorkout(T0)
    expect(w.name).toBeUndefined()
    await repo.switchTemplate(w.id, lower.id)
    expect((await repo.getWorkout(w.id))?.name).toBe('Lower Body Strength')
    await repo.switchTemplate(w.id, undefined)
    expect((await repo.getWorkout(w.id))?.name).toBeUndefined()
    await repo.discardWorkout(w.id)
    expect((await repo.startWorkout(lower.id, T0)).name).toBe('Lower Body Strength')
  })

  it('a typed name stays when the template changes; emptied, it follows the template again (item 13)', async () => {
    const lower = await templateByName('Lower Body Strength')
    const upper = await templateByName('Upper Body Strength')
    const w = await repo.openWorkout(T0)
    await repo.setWorkoutName(w.id, 'Hotel gym')
    await repo.switchTemplate(w.id, lower.id)
    await repo.beginWorkout(w.id, T0)
    await repo.switchTemplate(w.id, upper.id)
    expect((await repo.getWorkout(w.id))?.name).toBe('Hotel gym')
    await repo.setWorkoutName(w.id, '')
    await repo.switchTemplate(w.id, lower.id)
    expect((await repo.getWorkout(w.id))?.name).toBe('Lower Body Strength')
  })

  it('renames the workout only, trimmed; empty removes the name', async () => {
    const lower = await templateByName('Lower Body Strength')
    const w = await repo.startWorkout(lower.id, T0)
    await repo.setWorkoutName(w.id, ' Lower Body + Walk ')
    await repo.finishWorkout(w.id, {}, T0 + 3600_000)
    const saved = await repo.getWorkout(w.id)
    expect(saved?.name).toBe('Lower Body + Walk')
    expect(saved?.templateName).toBe('Lower Body Strength')
    expect((await repo.getTemplate(lower.id))?.name).toBe('Lower Body Strength')
    await repo.setWorkoutName(w.id, '  ')
    expect((await repo.getWorkout(w.id))?.name).toBeUndefined()
  })
})
