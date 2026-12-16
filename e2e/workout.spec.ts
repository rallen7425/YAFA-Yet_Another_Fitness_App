import { expect, test, type Page } from '@playwright/test'

// M2: recording a workout (spec 3.3, R10 to R17), at iPhone size in WebKit.

const shots = 'test-results/m2-screens'

const row = (page: Page, name: string) =>
  page.getByRole('region', { name: 'Workout log' }).getByRole('button').filter({ hasText: name })

async function startUpper(page: Page) {
  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: 'Upper Body Strength' })
  await expect(row(page, 'Overhead DB Press')).toBeVisible()
}

async function logSet(page: Page, values: { weight?: string; reps?: string; seconds?: string }, setNo: number) {
  const sheet = page.getByRole('dialog', { name: 'Sets' })
  if (values.weight !== undefined) await sheet.getByLabel('Weight (lb)', { exact: true }).fill(values.weight)
  if (values.reps !== undefined) await sheet.getByLabel('Reps', { exact: true }).fill(values.reps)
  if (values.seconds !== undefined) {
    // E2: set the countdown with − and +, run it to zero; it waits for Save.
    const want = Number(values.seconds)
    const shown = async () => {
      const [m, ss] = ((await sheet.getByTestId('countdown-time').textContent()) ?? '0:00').split(':')
      return Number(m) * 60 + Number(ss)
    }
    while ((await shown()) > want) await sheet.getByRole('button', { name: 'Less time' }).tap()
    while ((await shown()) < want) await sheet.getByRole('button', { name: 'More time' }).tap()
    await sheet.getByRole('button', { name: /^Start/ }).tap()
    await page.clock.runFor(want * 1000 + 500)
  }
  await sheet.getByRole('button', { name: `Save set ${setNo}` }).tap()
  await expect(sheet.getByRole('button', { name: `Edit set ${setNo}` })).toBeVisible()
}

test('records a full workout from a template (R10 to R16)', async ({ page }) => {
  await page.clock.install() // time flows as usual; the timed set fast-forwards its countdown
  await page.goto('/workout')
  // First time ever: Blank workout, timer running.
  await expect(page.locator('#template')).toHaveValue('')
  await expect(page.getByRole('timer')).toHaveText('00:00')
  await expect(page.getByRole('button', { name: 'Start workout' })).toBeVisible()
  await startUpper(page)
  await page.screenshot({ path: `${shots}/1-log.png`, fullPage: true })

  // Strength: two sets of Bench Press. The second is prefilled from the first.
  await row(page, 'Bench Press').tap()
  const sheet = page.getByRole('dialog', { name: 'Sets' })
  await expect(sheet.getByLabel('Weight (lb)', { exact: true })).toHaveValue('')
  await logSet(page, { weight: '95', reps: '12' }, 1)
  await expect(sheet.getByLabel('Weight (lb)', { exact: true })).toHaveValue('95')
  await sheet.getByRole('button', { name: 'Less reps' }).tap()
  await sheet.getByRole('button', { name: 'Less reps' }).tap()
  await page.screenshot({ path: `${shots}/2-set-panel.png` })
  await sheet.getByRole('button', { name: 'Save set 2' }).tap()
  await expect(sheet.getByTestId('set-row-2')).toContainText('95 ×10')

  // Edit set 1, then close.
  await sheet.getByRole('button', { name: 'Edit set 1' }).tap()
  await sheet.getByLabel('Reps', { exact: true }).fill('11')
  await sheet.getByRole('button', { name: 'Save set 1' }).tap()
  await sheet.getByRole('button', { name: 'Close' }).tap()
  await expect(row(page, 'Bench Press')).toContainText('95 ×11')
  await expect(row(page, 'Bench Press')).toContainText('95 ×10')
  await expect(row(page, 'Bench Press')).not.toContainText('Set 3')

  // Timed and bodyweight sets.
  await row(page, 'Side Plank').tap()
  await logSet(page, { seconds: '45' }, 1)
  await sheet.getByRole('button', { name: 'Close' }).tap()
  await expect(row(page, 'Side Plank')).toContainText('0:45')
  await row(page, 'Push Ups').tap()
  await logSet(page, { reps: '15' }, 1)
  await sheet.getByRole('button', { name: 'Close' }).tap()
  await expect(row(page, 'Push Ups')).toContainText('×15')

  // Add an existing exercise by body part and search.
  await page.getByRole('button', { name: 'Add exercise' }).tap()
  const add = page.getByRole('dialog', { name: 'Add exercise' })
  await add.getByLabel('Body part', { exact: true }).selectOption('Legs')
  await expect(add.getByRole('button', { name: /Bench Press/ })).toHaveCount(0)
  await add.getByLabel('Search or type a new exercise', { exact: true }).fill('goblet')
  await page.screenshot({ path: `${shots}/3-add-exercise.png` })
  await add.getByRole('button', { name: /Goblet Squat/ }).tap()
  await expect(row(page, 'Goblet Squat')).toBeVisible()

  // Add a new exercise.
  await page.getByRole('button', { name: 'Add exercise' }).tap()
  await add.getByLabel('Search or type a new exercise', { exact: true }).fill('Lat Pulldown')
  await expect(add).toContainText('New exercise: Lat Pulldown')
  await add.locator('#new-bodypart').selectOption('Back')
  await add.locator('#new-type').selectOption('Weights')
  await add.getByRole('button', { name: 'Add to today' }).tap()
  await expect(row(page, 'Lat Pulldown')).toBeVisible()
  await row(page, 'Lat Pulldown').tap()
  await logSet(page, { weight: '100', reps: '12' }, 1)
  await sheet.getByRole('button', { name: 'Close' }).tap()

  // Change the cardio: Hill intervals to Bike.
  await row(page, 'Hill intervals').tap()
  const cardio = page.getByRole('dialog', { name: 'Cardio' })
  await expect(cardio).toContainText('Last time: none yet')
  await cardio.getByLabel('Type', { exact: true }).selectOption('Bike')
  await cardio.getByLabel('Time (min)', { exact: true }).fill('30')
  await cardio.getByLabel('Distance (mi)', { exact: true }).fill('6.5')
  await page.screenshot({ path: `${shots}/4-cardio.png` })
  await cardio.getByRole('button', { name: 'Save cardio' }).tap()
  await expect(row(page, 'Bike')).toContainText('30 min')
  await expect(row(page, 'Bike')).toContainText('6.50 mi')

  // Section pencil: remove Stretch and move Push Ups up, for today only.
  await page.getByRole('button', { name: 'Edit warm-up list' }).tap()
  const edit = page.getByRole('dialog', { name: 'Edit Warm-up' })
  await edit.getByRole('button', { name: 'Remove Stretch' }).tap()
  await edit.getByRole('button', { name: 'Move Push Ups up' }).tap()
  await edit.getByRole('button', { name: 'Done' }).tap()
  await expect(row(page, 'Stretch')).toHaveCount(0)
  const names = await page.getByTestId('exercise-name').allTextContents()
  expect(names.indexOf('Push Ups')).toBeLessThan(names.indexOf('High Knees'))

  // Finish with Watch numbers.
  await page.getByRole('button', { name: 'Finish workout' }).tap()
  const finish = page.getByRole('dialog', { name: 'Finish workout' })
  await finish.getByLabel('Time', { exact: true }).fill('48')
  await finish.getByLabel('Active Cal', { exact: true }).fill('380')
  await finish.getByLabel('Avg heart rate', { exact: true }).fill('128')
  await page.screenshot({ path: `${shots}/5-finish.png` })
  await finish.getByRole('button', { name: 'Save workout' }).tap()
  await expect(page).toHaveURL(/\/history$/)

  // Next time: same template by default; the template itself is unchanged (R8); Last shows today (R2).
  await page.goto('/workout')
  await expect(page.locator('#template')).toHaveValue(/.+/)
  await expect(page.locator('#template option:checked')).toHaveText('Upper Body Strength')
  await expect(row(page, 'Stretch')).toBeVisible()
  await expect(row(page, 'Lat Pulldown')).toHaveCount(0)
  await expect(row(page, 'Hill intervals')).toBeVisible()
  await expect(row(page, 'Bench Press')).toContainText('95 ×11')
  await expect(row(page, 'Bench Press')).toContainText('Log')
  await row(page, 'Bench Press').tap()
  await expect(sheet.getByLabel('Weight (lb)', { exact: true })).toHaveValue('95')
  await expect(sheet.getByLabel('Reps', { exact: true })).toHaveValue('11')
  await sheet.getByRole('button', { name: 'Close' }).tap()
  // Cardio Last follows the type: Bike has history, Hill intervals has none.
  await row(page, 'Hill intervals').tap()
  await expect(cardio).toContainText('Last time: none yet')
  await cardio.getByLabel('Type', { exact: true }).selectOption('Bike')
  await expect(cardio).toContainText('Last time: 30 min · 6.50 mi')
  await expect(cardio.getByLabel('Time (min)', { exact: true })).toHaveValue('30')
})

test('keeps saved sets when the app is closed mid-workout (R17)', async ({ page, context }) => {
  await startUpper(page)
  await row(page, 'Bench Press').tap()
  await logSet(page, { weight: '95', reps: '12' }, 1)
  await logSet(page, { weight: '95', reps: '10' }, 2)
  const timerBefore = await page.getByRole('timer').textContent()
  await page.close()

  const again = await context.newPage()
  await again.goto('/')
  await again.getByRole('link', { name: 'Start workout' }).tap()
  await expect(row(again, 'Bench Press')).toContainText('95 ×12')
  await expect(row(again, 'Bench Press')).toContainText('95 ×10')
  await expect(again.locator('#template option:checked')).toHaveText('Upper Body Strength')
  // The timer carries on from the original start.
  expect(timerBefore).toBeTruthy()
  await expect(again.getByRole('timer')).not.toHaveText('00:00')
})

test('long names stay on one line and nothing scrolls sideways at 390px (R11)', async ({ page }) => {
  await startUpper(page)
  for (const name of ['Overhead DB Press', 'Bicep Curls EZ Curl', 'Bench Dips - Bodyweight']) {
    const el = page.getByTestId('exercise-name').filter({ hasText: name })
    const fit = await el.evaluate((n) => ({ over: n.scrollWidth - n.clientWidth, h: n.getBoundingClientRect().height }))
    expect(fit.h).toBe(24)
    if (name === 'Overhead DB Press') expect(fit.over).toBeLessThanOrEqual(0)
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)
  // Every row and the Finish button are tall enough to tap.
  for (const b of await page.getByRole('button').all()) {
    const box = await b.boundingBox()
    if (box && box.height > 0) expect(box.height, await b.textContent() ?? '').toBeGreaterThanOrEqual(28)
  }
})

test('sets up the workout before Start, then the timer runs and the button becomes Finish (feedback round 1)', async ({ page }) => {
  await startUpper(page)
  const timer = page.getByRole('timer')
  await expect(page.getByRole('button', { name: 'Finish workout' })).toHaveCount(0)
  await expect(timer).toHaveText('00:00')

  // Set up first: remove an exercise. The clock does not move.
  await page.getByRole('button', { name: 'Edit warm-up list' }).tap()
  await page.getByRole('dialog', { name: 'Edit Warm-up' }).getByRole('button', { name: 'Remove Stretch' }).tap()
  await page.getByRole('dialog', { name: 'Edit Warm-up' }).getByRole('button', { name: 'Done' }).tap()
  await page.waitForTimeout(1500)
  await expect(timer).toHaveText('00:00')

  await page.getByRole('button', { name: 'Start workout' }).tap()
  await expect(page.getByRole('button', { name: 'Finish workout' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Start workout' })).toHaveCount(0)
  await expect(timer).not.toHaveText('00:00', { timeout: 3000 })
})

test('saving a set before Start starts the workout', async ({ page }) => {
  await startUpper(page)
  await row(page, 'Bench Press').tap()
  await logSet(page, { weight: '95', reps: '12' }, 1)
  await page.getByRole('dialog', { name: 'Sets' }).getByRole('button', { name: 'Close' }).tap()
  await expect(page.getByRole('button', { name: 'Finish workout' })).toBeVisible()
})

test('Discard workout throws away an unfinished workout (feedback round 1)', async ({ page }) => {
  await startUpper(page)
  await page.getByRole('button', { name: 'Start workout' }).tap()
  await page.getByRole('button', { name: 'Finish workout' }).tap()
  const finish = page.getByRole('dialog', { name: 'Finish workout' })
  // Nothing saved: discards straight away.
  await finish.getByRole('button', { name: 'Discard workout' }).tap()
  await expect(page).toHaveURL(/\/$/)

  // With a saved set, it asks first.
  await page.getByRole('link', { name: 'Start workout' }).tap()
  // Nothing has been saved yet, so + opens Blank workout again.
  await expect(page.locator('#template')).toHaveValue('')
  await page.locator('#template').selectOption({ label: 'Upper Body Strength' })
  await row(page, 'Bench Press').tap()
  await logSet(page, { weight: '95', reps: '12' }, 1)
  await page.getByRole('dialog', { name: 'Sets' }).getByRole('button', { name: 'Close' }).tap()
  await page.getByRole('button', { name: 'Finish workout' }).tap()
  await finish.getByRole('button', { name: 'Discard workout' }).tap()
  await expect(finish).toContainText('Discard this workout and its 1 saved set?')
  await finish.getByRole('button', { name: 'Keep it' }).tap()
  await expect(finish.getByRole('button', { name: 'Save workout' })).toBeVisible()
  await finish.getByRole('button', { name: 'Discard workout' }).tap()
  await finish.getByRole('button', { name: 'Discard', exact: true }).tap()
  await expect(page).toHaveURL(/\/$/)

  // Nothing was kept: a fresh workout, and Bench Press has no Last.
  await page.getByRole('link', { name: 'Start workout' }).tap()
  await expect(page.getByRole('button', { name: 'Start workout' })).toBeVisible()
  await page.locator('#template').selectOption({ label: 'Upper Body Strength' })
  await expect(row(page, 'Bench Press')).toContainText('Log')
  await expect(row(page, 'Bench Press')).not.toContainText('95 ×12')
})

test('the section pencil can add an exercise to that section (feedback round 1)', async ({ page }) => {
  await startUpper(page)
  await page.getByRole('button', { name: 'Edit warm-up list' }).tap()
  const edit = page.getByRole('dialog', { name: 'Edit Warm-up' })
  await edit.getByRole('button', { name: 'Add exercise' }).tap()

  const add = page.getByRole('dialog', { name: 'Add exercise' })
  await expect(add.getByLabel('Section', { exact: true })).toHaveValue('Warm-up')
  await add.getByLabel('Search or type a new exercise', { exact: true }).fill('Arm Circles')
  await add.locator('#new-bodypart').selectOption('Shoulders')
  await add.locator('#new-type').selectOption('Timed')
  await add.getByRole('button', { name: 'Add to today' }).tap()

  // Back in the section editor, with the new exercise last, ready to move.
  await expect(edit).toBeVisible()
  await expect(edit.getByRole('listitem').last()).toContainText('Arm Circles')
  await edit.getByRole('button', { name: 'Move Arm Circles up' }).tap()
  await edit.getByRole('button', { name: 'Done' }).tap()
  const names = await page.getByTestId('exercise-name').allTextContents()
  expect(names.indexOf('Arm Circles')).toBe(names.indexOf('Side Plank') - 1)

  // Cardio's pencil goes to the cardio panel.
  await page.getByRole('button', { name: 'Edit cardio list' }).tap()
  await page.getByRole('dialog', { name: 'Edit Cardio' }).getByRole('button', { name: 'Add exercise' }).tap()
  await expect(page.getByRole('dialog', { name: 'Cardio' })).toBeVisible()
})
