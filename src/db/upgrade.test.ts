import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { expect, it } from 'vitest'
import { YafaDB } from './schema'

// Version 2 (feedback round 1): before the Start button existed, opening the
// log created a started workout. One left with no saved sets becomes a workout
// being set up again. Workouts with saved sets, and saved workouts, are untouched.
it('version 2 turns started workouts with no saved sets back into set-up', async () => {
  const name = 'yafa-upgrade-test'
  const v1 = new Dexie(name)
  v1.version(1).stores({
    exercises: 'id, name, bodyPart',
    templates: 'id, name',
    workouts: 'id, status, startedAt',
    sets: 'id, workoutId, [exerciseId+savedAt]',
    weights: 'id, date',
    settings: 'id',
  })
  const base = { templateName: 'Upper Body Strength', startedAt: 1, watch: {}, entries: [], updatedAt: 1 }
  await v1.table('workouts').bulkAdd([
    { ...base, id: 'empty', status: 'active' },
    { ...base, id: 'with-sets', status: 'active' },
    { ...base, id: 'saved', status: 'done' },
  ])
  await v1.table('sets').add({ id: 's1', workoutId: 'with-sets', exerciseId: 'e1', setNo: 1, reps: 10, savedAt: 1, updatedAt: 1 })
  v1.close()

  const db = new YafaDB(name)
  await db.open()
  expect(db.verno).toBe(2)
  const status = Object.fromEntries((await db.workouts.toArray()).map((w) => [w.id, w.status]))
  expect(status).toEqual({ empty: 'draft', 'with-sets': 'active', saved: 'done' })
  db.close()
  await Dexie.delete(name)
})
