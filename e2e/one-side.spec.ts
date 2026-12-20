import { expect, test, type Page } from '@playwright/test'

// E1 One side at a time (plan 7d; R1, R11, R12, R28), at iPhone size in WebKit.
// Screenshots go to test-results/e1-one-side for a side by side check against
// design/e1-one-side/.

test.use({ timezoneId: 'America/New_York' })

const shots = 'test-results/e1-one-side'
const day = (d: number, hour = 18) => new Date(2026, 11, d, hour)
const log = (page: Page) => page.getByRole('region', { name: 'Workout log' })
const logRow = (page: Page, name: string) => log(page).getByTestId('log-row').filter({ hasText: name })
const sheet = (page: Page) => page.getByRole('dialog', { name: 'Sets' })
const tplRow = (page: Page, name: string) =>
  page.getByRole('region', { name: 'Template exercises' }).getByRole('button', { name: new RegExp(`^${name}\\b`) })

async function openLower(page: Page, d = 15) {
  await page.clock.setFixedTime(day(d, 9))
  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: 'Lower Body Strength' })
}

async function saveReps(page: Page, label: RegExp | string, reps: string) {
  await sheet(page).getByLabel('Reps', { exact: true }).fill(reps)
  await sheet(page).getByRole('button', { name: label }).tap()
}

async function finish(page: Page) {
  await page.getByRole('button', { name: 'Finish workout' }).tap()
  await page.getByRole('dialog', { name: 'Finish workout' }).getByRole('button', { name: 'Save workout' }).tap()
  await expect(page).toHaveURL(/\/history$/)
}

/** Exercise settings from the set panel (R12, item 10). */
async function switchOneSide(page: Page) {
  await page.getByRole('dialog', { name: 'Sets' }).getByRole('button', { name: 'Exercise settings' }).tap()
  const settings = page.getByRole('dialog', { name: 'Exercise settings' })
  await settings.getByRole('switch', { name: 'One side at a time' }).tap()
  await settings.getByRole('button', { name: 'Save', exact: true }).tap()
  await expect(settings).toBeHidden()
}

test('Exercise settings switch One side at a time on; each set saves right then left and counts once (R11, R12)', async ({ page }) => {
  await openLower(page)
  await logRow(page, 'Lunge - Bodyweight').tap()
  await saveReps(page, 'Save set 1', '10')
  await expect(sheet(page).getByTestId('set-row-1')).toContainText('×10')

  // The exercise's settings turn it on for this exercise: set 1 (saved before) stays whole, set 2 has a row per side.
  await switchOneSide(page)
  await expect(sheet(page).getByRole('button', { name: 'Log each side' })).toHaveCount(0)
  await expect(sheet(page)).toContainText('One side at a time')
  await expect(sheet(page).getByTestId('set-row-2R')).toHaveAttribute('data-placeholder', '')
  await expect(sheet(page).getByTestId('set-row-2L')).toHaveAttribute('data-placeholder', '')

  // Right, then Left with the same numbers, in two taps.
  await saveReps(page, 'Save set 2 · Right', '10')
  const saveLeft = sheet(page).getByRole('button', { name: 'Save set 2 · Left' })
  await expect(saveLeft).toBeVisible()
  await expect(sheet(page).getByLabel('Reps', { exact: true })).toHaveValue('10')
  await expect(logRow(page, 'Lunge - Bodyweight')).toContainText('Set 2')
  await sheet(page).getByLabel('Reps', { exact: true }).fill('8')
  await saveLeft.tap()
  await expect(sheet(page).getByTestId('set-row-2L')).toContainText('×8')
  await expect(sheet(page).getByRole('button', { name: 'Save set 3 · Right' })).toBeVisible()

  // The log: R+L tag, one line per set, ×10/8 right first, and the planned 2 sets are done.
  const lunge = logRow(page, 'Lunge - Bodyweight')
  await expect(lunge.getByTestId('side-tag')).toHaveText('R+L')
  await expect(lunge).toContainText('×10/8')
  await expect(lunge).not.toContainText('Set 3')

  // Edit and delete one side.
  await sheet(page).getByRole('button', { name: 'Edit set 2 left' }).tap()
  await expect(sheet(page).getByRole('button', { name: 'Save set 2 · Left' })).toBeVisible()
  await saveReps(page, 'Save set 2 · Left', '9')
  await expect(lunge).toContainText('×10/9')
  await sheet(page).getByRole('button', { name: 'Delete set 2 right' }).tap()
  await expect(sheet(page).getByTestId('set-row-2R')).toHaveAttribute('data-placeholder', '')
  await expect(sheet(page).getByTestId('set-row-2L')).toContainText('×9')
  await expect(sheet(page).getByRole('button', { name: 'Save set 2 · Right' })).toBeVisible()
  await expect(lunge).toContainText('Set 2')
})

test('the template switch turns side rows on for the next workout; Last is per side; names stay on one line (R1, R11, R12)', async ({ page }) => {
  await page.clock.setFixedTime(day(14, 9))
  await page.goto('/workouts')
  await page.getByRole('button', { name: 'Edit Lower Body Strength' }).tap()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Edit template' }).tap()
  await tplRow(page, 'Single Leg Calf Raises').tap()
  const panel = page.getByRole('dialog', { name: 'Exercise in template' })
  const sw = panel.getByRole('switch', { name: 'One side at a time' })
  await expect(sw).toHaveAttribute('aria-checked', 'false')
  await sw.tap()
  await expect(sw).toHaveAttribute('aria-checked', 'true')
  await page.screenshot({ path: `${shots}/3-exercise-panel.png`, animations: 'disabled' })
  await panel.getByRole('button', { name: 'Save', exact: true }).tap()
  await page.getByRole('button', { name: 'Save template' }).tap()

  // Workout 1: both sides of two sets.
  await openLower(page, 14)
  const calf = logRow(page, 'Single Leg Cal')
  await expect(calf.getByTestId('side-tag')).toBeVisible()
  await calf.tap()
  for (const n of [1, 2]) {
    await saveReps(page, `Save set ${n} · Right`, '10')
    await saveReps(page, `Save set ${n} · Left`, '10')
  }
  await sheet(page).getByRole('button', { name: 'Close' }).tap()
  await finish(page)

  // The template's other fields are unchanged: still 2 sets, same type.
  // Workout 2: Last per side, and the panel as on the canvas.
  await openLower(page, 15)
  await expect(logRow(page, 'Single Leg Cal')).toContainText('×10')
  await logRow(page, 'Single Leg Cal').tap()
  await expect(sheet(page).getByTestId('set-row-1R')).toContainText('×10')
  await expect(sheet(page).getByTestId('set-row-2L')).toContainText('×10')
  await expect(sheet(page).getByTestId('set-row-3R')).toHaveCount(0)
  await expect(sheet(page).getByLabel('Reps', { exact: true })).toBeVisible()
  await saveReps(page, 'Save set 1 · Right', '10')
  await saveReps(page, 'Save set 1 · Left', '10')
  await page.screenshot({ path: `${shots}/1-set-panel.png` })
  await sheet(page).getByRole('button', { name: 'Close' }).tap()

  // A long one-side name stays on one line at 390px; the tag is not cut off.
  for (const row of await log(page).getByTestId('log-row').all()) {
    const name = row.getByTestId('exercise-name')
    const box = await name.boundingBox()
    expect(box?.height ?? 0).toBeLessThanOrEqual(24)
  }
  const tag = await logRow(page, 'Single Leg Cal').getByTestId('side-tag').boundingBox()
  expect((tag?.x ?? 0) + (tag?.width ?? 0)).toBeLessThan(390)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await page.screenshot({ path: `${shots}/2-log.png`, fullPage: true })
})

test('New exercise in + Add exercise has the One side at a time switch (R14, E1)', async ({ page }) => {
  await page.clock.setFixedTime(day(15, 9))
  await page.goto('/workout')
  await page.getByRole('button', { name: 'Add exercise' }).tap()
  const add = page.getByRole('dialog', { name: 'Add exercise' })
  await add.getByLabel('Search or type a new exercise').fill('Single Arm DB Row')
  await add.getByRole('switch', { name: 'One side at a time' }).tap()
  await add.getByRole('button', { name: /Add to today/ }).tap()
  await expect(logRow(page, 'Single Arm DB Row').getByTestId('side-tag')).toBeVisible()
  await logRow(page, 'Single Arm DB Row').tap()
  await expect(sheet(page).getByRole('button', { name: /Save set 1 · Right/ })).toBeVisible()
})
