import { expect, test, type Page } from '@playwright/test'
import { V2_DATA, V2_STORES } from './fixtures/v2-database'

// v2 R28: a phone with v1 data opens the new version. Everything recorded must
// still be there and read as before (intent success check 5). The database is
// written with plain IndexedDB, as v1 left it, before the app first runs.

/** Writes v1's database on the app's own address, from a page that does not run the app. */
async function writeV1Database(page: Page) {
  await page.goto('/manifest.webmanifest')
  await page.evaluate(
    ({ stores, data }) =>
      new Promise<void>((resolve, reject) => {
        // Dexie stores version 2 as 20.
        const open = indexedDB.open('yafa', 20)
        open.onerror = () => reject(open.error)
        open.onupgradeneeded = () => {
          for (const [table, spec] of Object.entries(stores)) {
            const [key, ...indexes] = spec.split(',').map((s) => s.trim())
            const store = open.result.createObjectStore(table, { keyPath: key })
            for (const i of indexes) store.createIndex(i, i.startsWith('[') ? i.slice(1, -1).split('+') : i)
          }
        }
        open.onsuccess = () => {
          const db = open.result
          const tx = db.transaction(Object.keys(data), 'readwrite')
          for (const [table, rows] of Object.entries(data)) for (const row of rows) tx.objectStore(table).add(row)
          tx.onerror = () => reject(tx.error)
          tx.oncomplete = () => {
            db.close()
            resolve()
          }
        }
      }),
    { stores: V2_STORES, data: V2_DATA as Record<string, object[]> },
  )
}

const readAll = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<{ version: number; data: Record<string, { id: string }[]> }>((resolve, reject) => {
        const open = indexedDB.open('yafa')
        open.onerror = () => reject(open.error)
        open.onsuccess = () => {
          const db = open.result
          const names = [...db.objectStoreNames]
          const data: Record<string, { id: string }[]> = {}
          const tx = db.transaction(names)
          for (const n of names) {
            const all = tx.objectStore(n).getAll()
            all.onsuccess = () => (data[n] = all.result as { id: string }[])
          }
          tx.oncomplete = () => {
            const version = db.version
            db.close()
            resolve({ version, data })
          }
        }
      }),
  )

test('v1 workouts, templates, weights and goals are all there after the update (R28)', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 11, 18))
  await writeV1Database(page)

  // Home: Rick's own goals, latest workout and weight.
  await page.goto('/')
  await expect(page.getByText('Legs and hills')).toBeVisible()
  await expect(page.getByRole('main')).toContainText('216')
  await expect(page.getByRole('img', { name: 'Workouts: 3 of 4' })).toBeVisible()

  // The stored records are the same ones, with only the new setting added.
  const { version, data } = await readAll(page)
  expect(version).toBe(30)
  const sorted = (rows: { id: string }[]) => [...rows].sort((a, b) => a.id.localeCompare(b.id))
  for (const [table, rows] of Object.entries(V2_DATA) as [string, { id: string }[]][]) {
    const want = table === 'settings' ? rows.map((r) => ({ ...r, minWorkoutMinutes: 20 })) : rows
    expect(sorted(data[table] ?? []), table).toEqual(sorted(want))
  }

  await page.goto('/history')
  const week = page.getByRole('region', { name: 'This week' })
  await expect(week.getByRole('link')).toHaveCount(3)
  await expect(week).toContainText('3 of 4 workouts')
  await expect(week.getByRole('link').first()).toContainText('69 min · 570 cal · 4 exercises')

  await week.getByRole('link').first().tap()
  await expect(page.getByRole('heading', { name: 'Legs and hills' })).toBeVisible()
  const log = page.getByRole('region', { name: 'Workout log' })
  const row = (name: string) => log.getByTestId('log-row').filter({ hasText: name })
  await expect(row('Goblet Squat')).toContainText('40 ×10')
  await expect(row('Goblet Squat')).toContainText('40 ×8')
  await expect(row('Goblet Squat')).toContainText('35 ×10') // Last, from Dec 8
  await expect(row('Goblet Squat')).toContainText('Note: Felt easy')
  await expect(row('Single Leg Calf Raises')).toContainText('×15/12')
  await expect(row('Hill intervals')).toContainText('34 min')
  await expect(row('Hill intervals')).toContainText('1.67 mi')
  await expect(row('Hill intervals')).not.toContainText('Pace')

  await page.goto('/workouts')
  await expect(page.getByRole('heading', { name: 'Lower Body Strength' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'My short day' })).toBeVisible()

  await page.goto('/weight')
  await expect(page.getByRole('main')).toContainText('218.4')

  // The workout left open under v1 is still open, with its saved set.
  await page.goto('/workout')
  await expect(page.locator('#template')).toHaveValue('t-mine')
  await expect(row('Bench Press')).toContainText('95 ×12')
  await expect(page.getByRole('button', { name: 'Finish workout' })).toBeVisible()
})
