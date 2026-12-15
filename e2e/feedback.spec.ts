import { expect, test, type Page } from '@playwright/test'

// Feedback round from workout 1 (plan 7b, intent/v1/feedback.md items 1, 2, 3, 4, 6, 7),
// at iPhone size in WebKit. Screenshots go to test-results/feedback-round for a side by
// side check against the approved screens in design/feedback-round/.

test.use({ timezoneId: 'America/New_York' })

const shots = 'test-results/feedback-round'
const day = (d: number, hour = 18) => new Date(2026, 11, d, hour)
const logRow = (page: Page, name: string) =>
  page.getByRole('region', { name: 'Workout log' }).getByTestId('log-row').filter({ hasText: name })
const sheet = (page: Page) => page.getByRole('dialog', { name: 'Sets' })

async function saveBench(page: Page, setNo: number, weight: string, reps: string) {
  await sheet(page).getByLabel('Weight (lb)', { exact: true }).fill(weight)
  await sheet(page).getByLabel('Reps', { exact: true }).fill(reps)
  await sheet(page).getByRole('button', { name: `Save set ${setNo}` }).tap()
  await expect(sheet(page).getByRole('button', { name: `Edit set ${setNo}` })).toBeVisible()
}

async function finish(page: Page) {
  await page.getByRole('button', { name: 'Finish workout' }).tap()
  const pop = page.getByRole('dialog', { name: 'Finish workout' })
  await pop.getByLabel('Time', { exact: true }).fill('44')
  await pop.getByLabel('Active Cal', { exact: true }).fill('350')
  await pop.getByRole('button', { name: 'Save workout' }).tap()
  await expect(page).toHaveURL(/\/history$/)
}

test('set panel: placeholder rows, Note, Save set N and Done (R11, R12; items 2, 3, 4)', async ({ page }) => {
  await page.clock.setFixedTime(day(15, 9))
  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: 'Upper Body Strength' })
  await logRow(page, 'Bench Press').tap()

  // Nothing saved: row 1 is a placeholder with an empty Today, though the steppers hold numbers.
  const row1 = sheet(page).getByTestId('set-row-1')
  await expect(row1).toHaveAttribute('data-placeholder', '')
  await saveBench(page, 1, '95', '12')
  await expect(row1).not.toHaveAttribute('data-placeholder')
  await expect(row1).toContainText('95 ×12')

  // The next row shows its number and nothing in Today; the 95 is only in the stepper.
  const row2 = sheet(page).getByTestId('set-row-2')
  await expect(row2).toHaveAttribute('data-placeholder', '')
  await expect(row2).not.toContainText('95')
  await expect(sheet(page).getByLabel('Weight (lb)', { exact: true })).toHaveValue('95')
  const color = await row2.evaluate((el) => getComputedStyle(el).color)
  expect(color).toBe('rgb(139, 147, 160)')

  // Save set N and Done are the same width.
  const save = await sheet(page).getByRole('button', { name: 'Save set 2' }).boundingBox()
  const done = await sheet(page).getByRole('button', { name: 'Done' }).boundingBox()
  expect(Math.abs((save?.width ?? 0) - (done?.width ?? 1))).toBeLessThan(1)

  await saveBench(page, 2, '95', '10')
  await sheet(page).getByLabel('Note', { exact: true }).fill('Seat on 4. Last set felt heavy.')
  await page.screenshot({ path: `${shots}/2-set-panel.png` })

  // Done closes without saving the numbers shown, and the log drops the marker.
  await sheet(page).getByLabel('Reps', { exact: true }).fill('8')
  await sheet(page).getByRole('button', { name: 'Done' }).tap()
  await expect(sheet(page)).toBeHidden()
  const bench = logRow(page, 'Bench Press')
  await expect(bench).toContainText('95 ×12')
  await expect(bench).toContainText('95 ×10')
  await expect(bench).not.toContainText('Set 3')
  await expect(bench).not.toContainText('95 ×8')
  await expect(bench.getByTestId('exercise-note')).toHaveText('Note: Seat on 4. Last set felt heavy.')

  // Done with nothing saved just closes; the Log marker stays.
  await logRow(page, 'Overhead DB Press').tap()
  await sheet(page).getByRole('button', { name: 'Done' }).tap()
  await expect(logRow(page, 'Overhead DB Press')).toContainText('Log')

  // A long note wraps on its own line and nothing scrolls sideways.
  await logRow(page, 'Bend over DB Row').tap()
  await sheet(page)
    .getByLabel('Note', { exact: true })
    .fill('Slow on the way down, and keep the back flat the whole time, both arms.')
  await sheet(page).getByRole('button', { name: 'Close' }).tap()
  const note = logRow(page, 'Bend over DB Row').getByTestId('exercise-note')
  expect((await note.boundingBox())?.height ?? 0).toBeGreaterThan(30)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await expect(logRow(page, 'Bench Press').getByTestId('exercise-name')).toHaveText('Bench Press')
  await page.screenshot({ path: `${shots}/1-workout-log.png`, fullPage: true })

  // Saved as typed: survives a reload, and the set panel shows it again.
  await page.reload()
  await expect(logRow(page, 'Bench Press').getByTestId('exercise-note')).toBeVisible()
  await expect(logRow(page, 'Bench Press')).not.toContainText('Set 3')
  await logRow(page, 'Bench Press').tap()
  await expect(sheet(page).getByLabel('Note', { exact: true })).toHaveValue('Seat on 4. Last set felt heavy.')

  // Add set means more to do: the marker comes back.
  await sheet(page).getByRole('button', { name: 'Add set' }).tap()
  await sheet(page).getByRole('button', { name: 'Close' }).tap()
  await expect(logRow(page, 'Bench Press')).toContainText('Set 3')
})

test('Past workout shows notes read-only and deletes a workout after asking (R20; items 1, 4)', async ({ page }) => {
  await page.clock.setFixedTime(day(14, 9))
  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: 'Upper Body Strength' })
  await logRow(page, 'Bench Press').tap()
  await saveBench(page, 1, '95', '12')
  await sheet(page).getByLabel('Note', { exact: true }).fill('Seat on 4.')
  await sheet(page).getByRole('button', { name: 'Close' }).tap()
  await finish(page)

  // The History list never shows notes.
  await expect(page.getByRole('main')).not.toContainText('Seat on 4.')
  await page.getByRole('region', { name: 'This week' }).getByRole('link').first().tap()
  const bench = logRow(page, 'Bench Press')
  await expect(bench.getByTestId('exercise-note')).toHaveText('Note: Seat on 4.')
  // Read-only: the row is not a button until Edit.
  await expect(page.getByRole('region', { name: 'Workout log' }).getByRole('button')).toHaveCount(0)
  await page.screenshot({ path: `${shots}/3-past-workout.png`, fullPage: true })

  // Delete asks first; Cancel keeps it.
  await page.getByRole('button', { name: 'Delete workout' }).tap()
  const prompt = page.getByRole('alertdialog', { name: 'Delete this workout?' })
  await expect(prompt).toContainText('Upper Body Strength · Mon, Dec 14')
  await expect(prompt).toContainText("Its sets are removed and this can't be undone.")
  await page.screenshot({ path: `${shots}/4-delete-prompt.png` })
  await prompt.getByRole('button', { name: 'Cancel' }).tap()
  await expect(prompt).toBeHidden()
  await expect(bench).toBeVisible()

  await page.getByRole('button', { name: 'Delete workout' }).tap()
  await prompt.getByRole('button', { name: 'Delete workout' }).tap()
  await expect(page).toHaveURL(/\/history$/)
  await expect(page.getByText('No workouts saved yet. Tap + to record one.')).toBeVisible()

  // Home's week count follows, and Last falls back to nothing.
  await page.goto('/')
  await expect(page.getByLabel('Workouts: 0 of 3')).toBeVisible()
  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: 'Upper Body Strength' })
  await expect(logRow(page, 'Bench Press')).not.toContainText('95')
})

test('History has Weight and Workouts headings with a divider (R19; item 7)', async ({ page }) => {
  await page.clock.setFixedTime(day(14, 9))
  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: 'Upper Body Strength' })
  await logRow(page, 'Bench Press').tap()
  await saveBench(page, 1, '95', '10')
  await sheet(page).getByRole('button', { name: 'Close' }).tap()
  await finish(page)

  await expect(page.getByRole('heading', { level: 2, name: 'Weight', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { level: 2, name: 'Workouts', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { level: 3, name: 'This week' })).toBeVisible()
  await expect(page.getByRole('separator')).toBeVisible()
  await page.screenshot({ path: `${shots}/5-history.png`, fullPage: true })
})

test('Weight: Save, Saved, Update and Delete entry follow the date (R22; item 6)', async ({ page }) => {
  await page.clock.setFixedTime(day(15, 8))
  await page.goto('/weight')
  const pounds = page.getByLabel('Pounds', { exact: true })
  const date = page.getByLabel('Date', { exact: true })

  await date.fill('2026-12-04')
  await pounds.fill('216')
  await page.getByRole('button', { name: 'Save weight' }).tap()
  await date.fill('2026-12-11')
  await pounds.fill('215.2')
  await page.getByRole('button', { name: 'Save weight' }).tap()

  // A new date: Save weight, no Delete entry.
  await date.fill('2026-12-15')
  await expect(page.getByRole('button', { name: 'Save weight' })).toBeEnabled()
  await expect(page.getByRole('button', { name: 'Delete entry' })).toBeHidden()
  await pounds.fill('214.6')
  await page.getByRole('button', { name: 'Save weight' }).tap()

  // Saved and unchanged: greyed Saved, Recorded for, Delete entry.
  await expect(page.getByRole('button', { name: 'Saved' })).toBeDisabled()
  await expect(page.getByRole('status')).toHaveText('Recorded for Tue, Dec 15')
  await expect(page.getByRole('button', { name: 'Delete entry' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Save weight' })).toBeHidden()
  await page.screenshot({ path: `${shots}/6-weight-saved.png`, fullPage: true })

  // Opening on a day already recorded shows Saved.
  await page.reload()
  await expect(pounds).toHaveValue('214.6')
  await expect(page.getByRole('button', { name: 'Saved' })).toBeDisabled()

  // Changed: Update weight.
  await page.getByRole('button', { name: 'Increase weight' }).tap()
  await expect(page.getByRole('status')).toHaveText('Recorded for Tue, Dec 15 as 214.6 lb. Tap Update to change it.')
  await page.getByRole('button', { name: 'Update weight' }).tap()
  await expect(page.getByRole('button', { name: 'Saved' })).toBeDisabled()
  const list = page.getByRole('list', { name: 'Weight entries' })
  await expect(list.getByRole('button').first()).toContainText('214.8')
  await expect(list.getByRole('button')).toHaveCount(3)

  // Tapping an entry picks its date.
  await list.getByRole('button').filter({ hasText: 'Dec 11' }).tap()
  await expect(date).toHaveValue('2026-12-11')
  await expect(pounds).toHaveValue('215.2')
  await expect(list.getByRole('button').filter({ hasText: 'Dec 11' })).toHaveAttribute('aria-current', 'true')

  // Delete entry asks first.
  await page.getByRole('button', { name: 'Delete entry' }).tap()
  const prompt = page.getByRole('alertdialog', { name: 'Delete the weight for Fri, Dec 11?' })
  await prompt.getByRole('button', { name: 'Cancel' }).tap()
  await expect(list.getByRole('button')).toHaveCount(3)
  await page.getByRole('button', { name: 'Delete entry' }).tap()
  await prompt.getByRole('button', { name: 'Delete entry' }).tap()
  await expect(list.getByRole('button')).toHaveCount(2)
  await expect(page.getByRole('button', { name: 'Save weight' })).toBeEnabled()
  await expect(page.getByRole('button', { name: 'Delete entry' })).toBeHidden()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('Past workout hides unlogged exercises; Edit shows them all with section pencils (R19, R20; item 9)', async ({ page }) => {
  await page.clock.setFixedTime(day(15, 9))
  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: 'Upper Body Strength' })
  await logRow(page, 'Bench Press').tap()
  await saveBench(page, 1, '95', '10')
  await saveBench(page, 2, '95', '8')
  await sheet(page).getByRole('button', { name: 'Close' }).tap()
  await logRow(page, 'Bend over DB Row').tap()
  await saveBench(page, 1, '25', '15')
  await sheet(page).getByRole('button', { name: 'Close' }).tap()
  await finish(page)

  // History counts only the two logged exercises, not the ten left empty.
  const row = page.getByRole('region', { name: 'This week' }).getByRole('link').first()
  await expect(row).toContainText('2 exercises')
  await row.tap()

  // Viewing: only logged exercises; Warm-up and Cardio have none and are hidden.
  const log = page.getByRole('region', { name: 'Workout log' })
  await expect(log.getByTestId('log-row')).toHaveCount(2)
  await expect(log).not.toContainText('Overhead DB Press')
  await expect(log).not.toContainText('Warm-up')
  await expect(log).not.toContainText('Cardio')
  await expect(log.getByRole('button')).toHaveCount(0)
  await expect(page.getByText('Exercises you did not log are hidden; tap Edit to see them all.')).toBeVisible()
  await page.screenshot({ path: `${shots}/7-past-workout-view.png`, fullPage: true })

  // Edit: every exercise, the empty ones with Log, and a pencil on each section.
  await page.getByRole('button', { name: 'Edit', exact: true }).tap()
  await expect(log.getByTestId('log-row')).toHaveCount(12)
  await expect(logRow(page, 'Overhead DB Press')).toContainText('Log')
  await expect(logRow(page, 'Bench Press')).not.toContainText('Log')
  for (const s of ['warm-up', 'strength', 'cardio']) await expect(page.getByRole('button', { name: `Edit ${s} list` })).toBeVisible()
  await page.screenshot({ path: `${shots}/8-past-workout-edit.png`, fullPage: true })

  await page.getByRole('button', { name: 'Edit strength list' }).tap()
  const editor = page.getByRole('dialog', { name: 'Edit Strength' })
  await expect(editor).toContainText('Changes apply to this workout only.')
  await page.screenshot({ path: `${shots}/9-past-workout-section-pencil.png` })

  // An empty exercise goes with no prompt.
  await editor.getByRole('button', { name: 'Remove Overhead DB Press' }).tap()
  await expect(editor).not.toContainText('Overhead DB Press')
  // One with sets asks first, then deletes its sets.
  await editor.getByRole('button', { name: 'Remove Bend over DB Row' }).tap()
  await expect(editor).toContainText('Remove Bend over DB Row and its 1 saved set?')
  await editor.getByRole('button', { name: 'Remove', exact: true }).tap()
  await expect(editor).not.toContainText('Bend over DB Row')
  // Reorder, then + Add exercise, which comes back to the editor.
  await editor.getByRole('button', { name: 'Move Bench Press down' }).tap()
  await editor.getByRole('button', { name: 'Add exercise' }).tap()
  const add = page.getByRole('dialog', { name: 'Add exercise' })
  await add.getByLabel('Search or type a new exercise').fill('Goblet')
  await add.getByRole('button', { name: /Goblet Squat/ }).tap()
  await expect(editor).toContainText('Goblet Squat')
  await editor.getByRole('button', { name: 'Done' }).tap()
  const strength = log.getByTestId('exercise-name')
  await expect(strength).toContainText(['Bicep Curls EZ Curl', 'Bench Press', 'Bench Dips - Bodyweight', 'Goblet Squat'])

  // Done: back to viewing, with only Bench Press logged.
  await page.getByRole('button', { name: 'Done', exact: true }).tap()
  await expect(log.getByTestId('log-row')).toHaveCount(1)
  await page.getByRole('link', { name: 'Back to History' }).tap()
  await expect(page.getByRole('region', { name: 'This week' }).getByRole('link').first()).toContainText('1 exercise')

  // The template is unchanged (R8), and Last for the removed row falls back to nothing.
  await page.clock.setFixedTime(day(16, 9))
  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: 'Upper Body Strength' })
  await expect(logRow(page, 'Overhead DB Press')).toBeVisible()
  await expect(logRow(page, 'Bend over DB Row')).not.toContainText('25')
  await expect(logRow(page, 'Bench Press')).toContainText('95 ×10')
  await expect(page.getByRole('region', { name: 'Workout log' })).not.toContainText('Goblet Squat')
})
