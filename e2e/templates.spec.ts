import { expect, test, type Locator, type Page } from '@playwright/test'

// M3: the Workouts tab (spec 3.2, R4 to R9), at iPhone size in WebKit.

const shots = 'test-results/m3-screens'
const NOTE = 'This only changes the workout template. Workouts you have already recorded are not changed.'

const card = (page: Page, name: string) => page.getByRole('listitem').filter({ has: page.getByRole('heading', { name, exact: true }) })
const tplRow = (page: Page, name: string) =>
  page.getByRole('region', { name: 'Template exercises' }).getByRole('button', { name: new RegExp(`^${name}\\b`) })
const logRow = (page: Page, name: string) =>
  page.getByRole('region', { name: 'Workout log' }).getByRole('button').filter({ hasText: name })

async function drag(page: Page, handle: Locator, target: Locator) {
  const from = await handle.boundingBox()
  const to = await target.boundingBox()
  if (!from || !to) throw new Error('drag: element not visible')
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await page.mouse.down()
  for (let i = 1; i <= 8; i++) {
    await page.mouse.move(from.x + from.width / 2, from.y + ((to.y + to.height / 2 - from.y - from.height / 2) * i) / 8 + from.height / 2)
  }
  await page.mouse.up()
}

test('lists the templates with Edit, Duplicate and Delete (R4)', async ({ page }) => {
  await page.goto('/workouts')
  const upper = card(page, 'Upper Body Strength')
  await expect(upper).toContainText('5 exercises · warm-up · cardio')
  await expect(upper).toContainText('Not used yet')
  for (const action of ['Edit', 'Duplicate', 'Delete']) {
    await expect(upper.getByRole('button', { name: `${action} Upper Body Strength` })).toBeVisible()
  }
  await expect(page.getByRole('button', { name: 'Create New Workout Template' })).toBeVisible()
  await page.screenshot({ path: `${shots}/1-list.png` })
})

test('Edit and Delete prompt first that recorded workouts are not changed (R5)', async ({ page }) => {
  await page.goto('/workouts')
  await page.getByRole('button', { name: 'Delete Lower Body Strength' }).tap()
  const prompt = page.getByRole('alertdialog')
  await expect(prompt).toContainText('Delete “Lower Body Strength”?')
  await expect(prompt).toContainText(NOTE)
  await page.screenshot({ path: `${shots}/2-delete-prompt.png` })
  await prompt.getByRole('button', { name: 'Cancel' }).tap()
  await expect(card(page, 'Lower Body Strength')).toBeVisible()

  await page.getByRole('button', { name: 'Delete Lower Body Strength' }).tap()
  await prompt.getByRole('button', { name: 'Delete template' }).tap()
  await expect(page.getByRole('status')).toContainText('“Lower Body Strength” deleted. Past workouts are unchanged.')
  await expect(card(page, 'Lower Body Strength')).toHaveCount(0)

  await page.getByRole('button', { name: 'Edit Upper Body Strength' }).tap()
  await expect(prompt).toContainText('Edit “Upper Body Strength”')
  await expect(prompt).toContainText(NOTE)
  await prompt.getByRole('button', { name: 'Edit template' }).tap()
  await expect(page.getByRole('heading', { name: 'Edit workout template' })).toBeVisible()
  await expect(page.getByRole('note')).toContainText('Workouts you have already recorded are not changed.')
})

test('Duplicate creates “[name] copy”, ready to edit (R6)', async ({ page }) => {
  await page.goto('/workouts')
  await page.getByRole('button', { name: 'Duplicate Upper Body Strength' }).tap()
  await expect(page.getByRole('status')).toContainText('Created “Upper Body Strength copy”.')
  await expect(card(page, 'Upper Body Strength copy')).toContainText('5 exercises · warm-up · cardio')
})

test('an edited template is used by the next workout; recorded history stays (R5, R7, R8)', async ({ page }) => {
  // Record a workout first.
  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: 'Upper Body Strength' })
  await logRow(page, 'Bench Press').tap()
  const sets = page.getByRole('dialog', { name: 'Sets' })
  await sets.getByLabel('Weight (lb)', { exact: true }).fill('95')
  await sets.getByLabel('Reps', { exact: true }).fill('12')
  await sets.getByRole('button', { name: 'Save set 1' }).tap()
  await sets.getByRole('button', { name: 'Close' }).tap()
  await page.getByRole('button', { name: 'Finish workout' }).tap()
  await page.getByRole('dialog', { name: 'Finish workout' }).getByRole('button', { name: 'Save workout' }).tap()
  await expect(page).toHaveURL(/\/history$/)

  // Edit the template.
  await page.goto('/workouts')
  await expect(card(page, 'Upper Body Strength')).toContainText(/Used [A-Z][a-z]{2} \d+/)
  await page.getByRole('button', { name: 'Edit Upper Body Strength' }).tap()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Edit template' }).tap()
  await page.getByLabel('Name', { exact: true }).fill('Upper A')
  await page.screenshot({ path: `${shots}/3-editor.png`, fullPage: true })

  // Bench Press: 3 sets, start at 100 lb.
  await tplRow(page, 'Bench Press').tap()
  const panel = page.getByRole('dialog', { name: 'Exercise in template' })
  await panel.getByRole('button', { name: 'More sets' }).tap()
  await panel.getByRole('radio', { name: 'Set a weight' }).tap()
  await panel.getByLabel('Weight (lb)', { exact: true }).fill('100')
  await page.screenshot({ path: `${shots}/4-exercise-panel.png` })
  await panel.getByRole('button', { name: 'Save', exact: true }).tap()
  await expect(tplRow(page, 'Bench Press')).toContainText('3')
  await expect(tplRow(page, 'Bench Press')).toContainText('100 lb')

  // Remove Stretch; move Side Plank up with the fallback; drag Bicep Curls above Bench Press.
  await tplRow(page, 'Stretch').tap()
  await panel.getByRole('button', { name: 'Remove from template' }).tap()
  await expect(tplRow(page, 'Stretch')).toHaveCount(0)
  await tplRow(page, 'Side Plank').tap()
  await panel.getByRole('button', { name: 'Move up' }).tap()
  await expect(panel).toHaveCount(0)
  await drag(page, page.getByRole('button', { name: 'Drag Bicep Curls EZ Curl' }), tplRow(page, 'Bench Press'))

  // Add an exercise.
  await page.getByRole('button', { name: 'Add exercise' }).tap()
  const add = page.getByRole('dialog', { name: 'Add exercise' })
  await add.getByLabel('Search or type a new exercise', { exact: true }).fill('goblet')
  await add.getByRole('button', { name: /Goblet Squat/ }).tap()
  await page.getByRole('button', { name: 'Save template' }).tap()
  await expect(page).toHaveURL(/\/workouts$/)
  await expect(card(page, 'Upper A')).toBeVisible()

  // The next workout uses it.
  await page.goto('/workout')
  await expect(page.locator('#template option:checked')).toHaveText('Upper A')
  const names = await page.getByTestId('exercise-name').allTextContents()
  expect(names).not.toContain('Stretch')
  expect(names).toContain('Goblet Squat')
  expect(names.indexOf('Side Plank')).toBeLessThan(names.indexOf('Plank'))
  expect(names.indexOf('Bicep Curls EZ Curl')).toBeLessThan(names.indexOf('Bench Press'))
  // History is kept: Last still shows the recorded set; the start value fills the weight.
  await expect(logRow(page, 'Bench Press')).toContainText('95 ×12')
  await logRow(page, 'Bench Press').tap()
  await expect(sets.getByLabel('Weight (lb)', { exact: true })).toHaveValue('100')
  await expect(sets.getByLabel('Reps', { exact: true })).toHaveValue('12')
  await expect(sets.getByTestId('set-row-3')).toBeVisible()
})

test('creates a new template, which the log offers (R4, R7)', async ({ page }) => {
  await page.goto('/workouts')
  await page.getByRole('button', { name: 'Create New Workout Template' }).tap()
  await expect(page.getByRole('heading', { name: 'New workout template' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Save template' })).toBeDisabled()
  await page.getByLabel('Name', { exact: true }).fill('Core')
  for (const name of ['Plank', 'Side Plank']) {
    await page.getByRole('button', { name: 'Add exercise' }).tap()
    const add = page.getByRole('dialog', { name: 'Add exercise' })
    await add.getByLabel('Search or type a new exercise', { exact: true }).fill(name)
    await add.getByRole('button', { name: new RegExp(`^${name}`) }).first().tap()
  }
  // Cardio row from Add exercise.
  await page.getByRole('button', { name: 'Add exercise' }).tap()
  await page.getByRole('dialog', { name: 'Add exercise' }).getByLabel('Section', { exact: true }).selectOption('Cardio')
  await page.getByRole('dialog', { name: 'Add exercise' }).getByRole('button', { name: 'Choose cardio' }).tap()
  const panel = page.getByRole('dialog', { name: 'Exercise in template' })
  await panel.getByLabel('Cardio type', { exact: true }).selectOption('Bike')
  await panel.getByRole('button', { name: 'Add to template' }).tap()
  await expect(tplRow(page, 'Bike')).toBeVisible()

  await page.getByRole('button', { name: 'Save template' }).tap()
  await expect(card(page, 'Core')).toContainText('2 exercises · cardio')
  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: 'Core' })
  await expect(logRow(page, 'Side Plank')).toBeVisible()
  await expect(logRow(page, 'Bike')).toBeVisible()
})

test('leaving the editor with unsaved changes asks first', async ({ page }) => {
  await page.goto('/workouts')
  await page.getByRole('button', { name: 'Edit Upper Body Strength' }).tap()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Edit template' }).tap()
  await page.getByLabel('Name', { exact: true }).fill('Changed')
  await page.getByRole('button', { name: 'Back to workouts' }).tap()
  const prompt = page.getByRole('alertdialog')
  await expect(prompt).toContainText('Discard changes?')
  await prompt.getByRole('button', { name: 'Keep editing' }).tap()
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Changed')
  await page.getByRole('button', { name: 'Back to workouts' }).tap()
  await prompt.getByRole('button', { name: 'Discard' }).tap()
  await expect(card(page, 'Upper Body Strength')).toBeVisible()
})

test('drags an exercise in the section editor of the log (R13)', async ({ page }) => {
  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: 'Upper Body Strength' })
  await page.getByRole('button', { name: 'Edit warm-up list' }).tap()
  const edit = page.getByRole('dialog', { name: 'Edit Warm-up' })
  await drag(page, edit.getByRole('button', { name: 'Drag Side Plank' }), edit.getByRole('listitem').filter({ hasText: 'Stretch' }))
  await expect(edit.getByRole('listitem').first()).toContainText('Side Plank')
})
