import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { describe, expect, it } from 'vitest'
import { V2_DATA, V2_STORES } from '../../e2e/fixtures/v2-database'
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
  // Goes on through version 3 in the same open.
  expect(db.verno).toBe(3)
  const status = Object.fromEntries((await db.workouts.toArray()).map((w) => [w.id, w.status]))
  expect(status).toEqual({ empty: 'draft', 'with-sets': 'active', saved: 'done' })
  db.close()
  await Dexie.delete(name)
})

// Version 3 (v2 plan section 3): only the settings record gains a field. This is
// the only copy of the user's data, so everything else must come through as it was.
describe('version 3 keeps everything v1 recorded', () => {
  type TableName = keyof typeof V2_DATA
  const tables = Object.keys(V2_DATA) as TableName[]
  const byId = (rows: { id: string }[]) => [...rows].sort((a, b) => a.id.localeCompare(b.id))

  /** v1's database class as it shipped: versions 1 and 2, no 3. */
  const v1App = (name: string) => {
    const old = new Dexie(name)
    old.version(1).stores(V2_STORES)
    old.version(2).stores(V2_STORES)
    return old
  }
  const writeV1 = async (name: string) => {
    const old = v1App(name)
    for (const t of tables) await old.table(t).bulkAdd(structuredClone(V2_DATA[t]))
    old.close()
  }
  const readAll = async (db: Dexie) =>
    Object.fromEntries(await Promise.all(tables.map(async (t) => [t, byId(await db.table(t).toArray())] as const)))

  const expected = Object.fromEntries(
    tables.map((t) => [t, byId(t === 'settings' ? V2_DATA.settings.map((s) => ({ ...s, minWorkoutMinutes: 20 })) : V2_DATA[t])]),
  )

  it('changes nothing but the new minimum workout time', async () => {
    const name = 'yafa-v3-upgrade'
    await writeV1(name)
    const db = new YafaDB(name)
    await db.open()
    expect(db.verno).toBe(3)
    expect(await readAll(db)).toEqual(expected)
    // The index behind "Last" still finds the sets.
    expect(await db.sets.where('[exerciseId+savedAt]').between(['goblet', Dexie.minKey], ['goblet', Dexie.maxKey]).count()).toBe(3)

    // A minimum the user has set is never put back to 20 by opening again.
    await db.settings.update('settings', { minWorkoutMinutes: 30 })
    db.close()
    const again = new YafaDB(name)
    await again.open()
    expect((await again.settings.get('settings'))?.minWorkoutMinutes).toBe(30)
    again.close()
    await Dexie.delete(name)
  })

  it('a failed upgrade leaves the v1 data as it was', async () => {
    const name = 'yafa-v3-fails'
    await writeV1(name)
    const broken = v1App(name)
    broken.version(3).stores(V2_STORES).upgrade(async (tx) => {
      await tx.table('settings').toCollection().modify((s: { minWorkoutMinutes?: number }) => {
        s.minWorkoutMinutes = 20
      })
      throw new Error('stopped part way')
    })
    await expect(broken.open()).rejects.toThrow()
    broken.close()
    const old = v1App(name)
    await old.open()
    expect(old.backendDB().version).toBe(20)
    expect(await readAll(old)).toEqual(Object.fromEntries(tables.map((t) => [t, byId(V2_DATA[t])])))
    old.close()
    await Dexie.delete(name)
  })

  it('v1 can still open and add to upgraded data, so a release can be rolled back', async () => {
    const name = 'yafa-v3-rollback'
    await writeV1(name)
    const db = new YafaDB(name)
    await db.open()
    db.close()

    const old = v1App(name)
    await old.open()
    expect(await readAll(old)).toEqual(expected)
    await old.table('weights').add({ id: 'kg3', date: '2026-12-15', lb: 215, updatedAt: 1 })
    old.close()

    const back = new YafaDB(name)
    await back.open()
    expect(await back.weights.count()).toBe(3)
    expect(await back.workouts.count()).toBe(V2_DATA.workouts.length)
    back.close()
    await Dexie.delete(name)
  })
})
