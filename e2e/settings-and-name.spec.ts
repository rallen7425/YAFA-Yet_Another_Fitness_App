import { expect, test, type Page } from '@playwright/test'

// Items 10 and 11 from workouts 3 to 5 (plan 7f; R12, R16, R20, R28), at iPhone size in WebKit.
// Screenshots go to test-results/feedback-round for a side by side check against
// design/feedback-round/ files 10 to 13.

test.use({ timezoneId: 'America/New_York' })

const shots = 'test-results/feedback-round'
const day = (d: number, hour = 9) => new Date(2026, 11, d, hour)
const logRow = (page: Page, name: string) =>
  page.getByRole('region', { name: 'Workout log' }).getByTestId('log-row').filter({ hasText: name })
const sheet = (page: Page) => page.getByRole('dialog', { name: 'Sets' })
const settings = (page: Page) => page.getByRole('dialog', { name: 'Exercise settings' })
const finishPop = (page: Page) => page.getByRole('dialog', { name: 'Finish workout' })
const firstInHistory = (page: Page) => page.getByRole('region', { name: 'This week' }).getByRole('link').first()

async function open(page: Page, template: string) {
  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: template })
}

async function saveReps(page: Page, label: string, reps: string) {
  await sheet(page).getByLabel('Reps', { exact: true }).fill(reps)
  await sheet(page).getByRole('button', { name: label }).tap()
}

const openSettings = (page: Page) => sheet(page).getByRole('button', { name: 'Exercise settings' }).tap()
const saveSettings = (page: Page) => settings(page).getByRole('button', { name: 'Save', exact: true }).tap()

/** The stored template, to show that nothing in it changed (R8). */
const storedTemplates = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<string>((resolve, reject) => {
        const req = indexedDB.open('yafa')
        req.onerror = () => reject(req.error)
        req.onsuccess = () => {
          const all = req.result.transaction('templates').objectStore('templates').getAll()
          all.onsuccess = () => {
            resolve(JSON.stringify(all.result.map((t) => ({ name: t.name, entries: t.entries }))))
            req.result.close()
          }
        }
      }),
  )

test('exercise settings open from the set panel and change the exercise, not the template (R12, item 10)', async ({ page }) => {
  await page.clock.setFixedTime(day(15))
  await open(page, 'Lower Body Strength')
  const before = await storedTemplates(page)
  const lunge = logRow(page, 'Lunge - Bodyweight')
  await lunge.tap()
  await expect(sheet(page).getByRole('button', { name: 'Log each side' })).toHaveCount(0)

  // Nothing saved yet: Type can change, and the panel follows it.
  await openSettings(page)
  await expect(settings(page).getByLabel('Type')).toBeEnabled()
  await settings(page).getByLabel('Type').selectOption('Weights')
  await saveSettings(page)
  await expect(sheet(page).getByLabel('Weight (lb)', { exact: true })).toBeVisible()
  await openSettings(page)
  await settings(page).getByLabel('Type').selectOption('Bodyweight')
  await saveSettings(page)
  await expect(sheet(page).getByLabel('Weight (lb)', { exact: true })).toHaveCount(0)

  await saveReps(page, 'Save set 1', '10')
  await expect(sheet(page).getByRole('button', { name: 'Edit set 1' })).toBeVisible()
  await page.screenshot({ path: `${shots}/10-set-panel-settings-button.png`, animations: 'disabled' })

  // A set is saved: Type is locked. Close changes nothing and goes back to the set panel.
  await openSettings(page)
  await expect(settings(page).getByLabel('Type')).toBeDisabled()
  await expect(settings(page).getByLabel('Body part')).toBeEnabled()
  await settings(page).getByRole('switch', { name: 'One side at a time' }).tap()
  await page.screenshot({ path: `${shots}/11-exercise-settings-in-workout.png`, animations: 'disabled' })
  await settings(page).getByRole('button', { name: 'Close' }).tap()
  await expect(sheet(page).getByRole('button', { name: 'Save set 2', exact: true })).toBeVisible()

  // On: the next set is a pair of side rows; numbers typed but not saved stay.
  await sheet(page).getByLabel('Reps', { exact: true }).fill('7')
  await openSettings(page)
  await settings(page).getByRole('switch', { name: 'One side at a time' }).tap()
  await saveSettings(page)
  await expect(sheet(page).getByTestId('set-row-1')).toContainText('×10')
  await expect(sheet(page).getByTestId('set-row-2R')).toBeVisible()
  await expect(sheet(page).getByTestId('set-row-2L')).toBeVisible()
  await expect(sheet(page).getByLabel('Reps', { exact: true })).toHaveValue('7')
  await saveReps(page, 'Save set 2 · Right', '10')
  await saveReps(page, 'Save set 2 · Left', '8')
  await expect(lunge).toContainText('×10/8')

  // Off again: the saved sides keep their numbers and are still one set, so set 3 is next.
  await openSettings(page)
  await settings(page).getByRole('switch', { name: 'One side at a time' }).tap()
  await saveSettings(page)
  await expect(sheet(page).getByTestId('set-row-2R')).toContainText('×10')
  await expect(sheet(page).getByTestId('set-row-2L')).toContainText('×8')
  await saveReps(page, 'Save set 3', '6')
  await expect(sheet(page).getByTestId('set-row-3')).toContainText('×6')
  await expect(sheet(page).getByRole('button', { name: 'Save set 4', exact: true })).toBeVisible()
  await expect(lunge).toContainText('×10/8')
  await expect(lunge.getByTestId('side-tag')).toHaveCount(0)

  expect(await storedTemplates(page)).toBe(before)
})

test('settings wait while a countdown runs (R12, item 10, E2)', async ({ page }) => {
  await page.clock.install({ time: day(15) })
  await open(page, 'Upper Body Strength')
  await logRow(page, 'Side Plank').tap()
  await sheet(page).getByRole('button', { name: 'More time' }).tap()
  await sheet(page).getByRole('button', { name: /^Start/ }).tap()
  await expect(sheet(page).getByRole('button', { name: 'Exercise settings' })).toBeDisabled()
  await sheet(page).getByRole('button', { name: 'Stop' }).tap()
  await expect(sheet(page).getByRole('button', { name: 'Exercise settings' })).toBeEnabled()
})

test('name a workout in Finish and in Past workout Edit; the template keeps its name (R8, R16, R20, item 11)', async ({ page }) => {
  await page.clock.setFixedTime(day(19))
  await open(page, 'Lower Body Strength')
  const before = await storedTemplates(page)
  await logRow(page, 'Lunge - Bodyweight').tap()
  await saveReps(page, 'Save set 1', '12')
  await sheet(page).getByRole('button', { name: 'Done' }).tap()
  await page.getByRole('button', { name: 'Finish workout' }).tap()
  const name = finishPop(page).getByLabel('Workout name')
  await expect(name).toHaveValue('Lower Body Strength')
  await name.fill('Lower Body + Walk')
  await finishPop(page).getByLabel('Time', { exact: true }).fill('69')
  await finishPop(page).getByLabel('Active Cal', { exact: true }).fill('570')
  await finishPop(page).getByLabel('Avg heart rate', { exact: true }).fill('120')
  await page.screenshot({ path: `${shots}/12-finish-workout-name.png`, animations: 'disabled' })
  await finishPop(page).getByRole('button', { name: 'Save workout' }).tap()

  await expect(firstInHistory(page)).toContainText('Lower Body + Walk')
  await page.goto('/')
  await expect(page.getByRole('region', { name: 'Latest workout' })).toContainText('Lower Body + Walk')

  // Past workout: the title becomes the field in Edit, and saves as you type.
  await page.goto('/history')
  await firstInHistory(page).tap()
  await expect(page.getByRole('heading', { level: 1, name: 'Lower Body + Walk' })).toBeVisible()
  await expect(page.getByLabel('Workout name')).toHaveCount(0)
  await page.getByRole('button', { name: 'Edit', exact: true }).tap()
  await page.getByLabel('Workout name').fill('Legs and a very long name that does not fit the screen')
  await page.getByRole('button', { name: 'Done', exact: true }).tap()
  await expect(page.getByRole('heading', { level: 1, name: /^Legs and a very long name/ })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1, name: /^Legs and a very long name/ })).toBeVisible()

  // Emptied, it goes back to the template's name.
  await page.getByRole('button', { name: 'Edit', exact: true }).tap()
  await page.getByLabel('Workout name').fill('')
  await page.getByRole('button', { name: 'Done', exact: true }).tap()
  await expect(page.getByRole('heading', { level: 1, name: 'Lower Body Strength' })).toBeVisible()
  expect(await storedTemplates(page)).toBe(before)
})

test('a blank workout shows as Workout until it is named (R16, R20, item 11)', async ({ page }) => {
  await page.clock.setFixedTime(day(18))
  await page.goto('/workout')
  await page.getByRole('button', { name: 'Add exercise' }).tap()
  const add = page.getByRole('dialog', { name: 'Add exercise' })
  await add.getByLabel('Search or type a new exercise').fill('Lunge')
  await add.getByRole('button', { name: /Lunge - Bodyweight/ }).tap()
  await logRow(page, 'Lunge - Bodyweight').tap()
  await saveReps(page, 'Save set 1', '12')
  await sheet(page).getByRole('button', { name: 'Done' }).tap()
  await page.getByRole('button', { name: 'Finish workout' }).tap()
  await expect(finishPop(page).getByLabel('Workout name')).toHaveValue('')
  await finishPop(page).getByRole('button', { name: 'Save workout' }).tap()

  await expect(firstInHistory(page)).toContainText('Workout')
  await expect(firstInHistory(page)).not.toContainText('Blank workout')
  await firstInHistory(page).tap()
  await expect(page.getByRole('heading', { level: 1, name: 'Workout', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Edit', exact: true }).tap()
  await expect(page.getByLabel('Workout name')).toHaveValue('')
  await page.getByLabel('Workout name').fill('Treadmill walk')
  await page.screenshot({ path: `${shots}/13-past-workout-edit-name.png`, animations: 'disabled' })
  await page.getByRole('link', { name: 'Back to History' }).tap()
  await expect(firstInHistory(page)).toContainText('Treadmill walk')
})

test('name the workout before Start and during it; Finish starts with that name (R10, R16, item 13)', async ({ page }) => {
  await page.clock.setFixedTime(day(20))
  await open(page, 'Lower Body Strength')
  const before = await storedTemplates(page)
  const title = page.getByRole('heading', { level: 1 })
  const change = page.getByRole('button', { name: 'Change workout name' })
  const field = page.getByLabel('Workout name', { exact: true })
  await expect(title).toHaveText('Workout')
  await page.screenshot({ path: `${shots}/14a-log-title.png`, animations: 'disabled' })

  // Before Start: the field opens ready to type, and naming does not start the workout.
  await change.tap()
  await expect(field).toBeFocused()
  await expect(field).toHaveValue('Lower Body Strength')
  await field.fill('Legs + Walk')
  await page.screenshot({ path: `${shots}/14b-log-naming.png`, animations: 'disabled' })
  await field.press('Enter')
  await expect(title).toHaveText('Legs + Walk')
  await expect(page.getByRole('button', { name: 'Start workout' })).toBeVisible()

  // Another template keeps the typed name; so does closing the app.
  await page.locator('#template').selectOption({ label: 'Upper Body Strength' })
  await expect(logRow(page, 'Bench Press')).toBeVisible()
  await expect(title).toHaveText('Legs + Walk')
  await page.locator('#template').selectOption({ label: 'Lower Body Strength' })
  await page.reload()
  await expect(title).toHaveText('Legs + Walk')

  // During the workout, with a long name: one line, timer still on screen.
  await logRow(page, 'Lunge - Bodyweight').tap()
  await saveReps(page, 'Save set 1', '12')
  await sheet(page).getByRole('button', { name: 'Done' }).tap()
  await change.tap()
  await field.fill('Lower Body Strength and Treadmill Walk')
  await field.press('Enter')
  expect((await title.boundingBox())?.height ?? 99).toBeLessThan(44)
  const timer = await page.getByRole('timer').boundingBox()
  expect((timer?.x ?? 0) + (timer?.width ?? 999)).toBeLessThanOrEqual(390)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await page.screenshot({ path: `${shots}/14c-log-long-name.png`, animations: 'disabled' })

  await page.getByRole('button', { name: 'Finish workout' }).tap()
  await expect(finishPop(page).getByLabel('Workout name')).toHaveValue('Lower Body Strength and Treadmill Walk')
  await finishPop(page).getByRole('button', { name: 'Save workout' }).tap()
  await expect(firstInHistory(page)).toContainText('Lower Body Strength and Treadmill Walk')
  expect(await storedTemplates(page)).toBe(before)
})
