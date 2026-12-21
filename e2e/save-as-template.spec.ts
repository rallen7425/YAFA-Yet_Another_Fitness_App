import { expect, test, type Page } from '@playwright/test'

// v2 change 5: keep a changed workout as a new template (R16, R20, R31).

const shots = 'test-results/v2-screens'
const log = (page: Page) => page.getByRole('region', { name: 'Workout log' })
const row = (page: Page, name: string) => log(page).getByTestId('log-row').filter({ hasText: name })
const finishPopup = (page: Page) => page.getByRole('dialog', { name: 'Finish workout' })
const popup = (page: Page) => page.getByRole('dialog', { name: 'Save changes as new workout template' })
const box = (page: Page) => finishPopup(page).getByRole('checkbox', { name: 'Also save changes as new workout template' })

async function open(page: Page, template: string) {
  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: template })
}

async function add(page: Page, name: string) {
  await page.getByRole('button', { name: 'Add exercise' }).tap()
  const panel = page.getByRole('dialog', { name: 'Add exercise' })
  await panel.getByLabel('Search or type a new exercise', { exact: true }).fill(name)
  await panel.getByRole('button', { name: new RegExp(`^${name}`) }).first().tap()
  await expect(row(page, name)).toBeVisible()
}

async function saveSet(page: Page, name: string, weight: string, reps: string) {
  await row(page, name).tap()
  const sheet = page.getByRole('dialog', { name: 'Sets' })
  await sheet.getByLabel('Weight (lb)', { exact: true }).fill(weight)
  await sheet.getByLabel('Reps', { exact: true }).fill(reps)
  await sheet.getByRole('button', { name: 'Save set 1' }).tap()
  await sheet.getByRole('button', { name: 'Close' }).tap()
}

test('a workout with only weights and reps is not a change; an added exercise is, and becomes a new template (R16, R31)', async ({ page }) => {
  await open(page, 'Lower Body Strength')
  await saveSet(page, 'Goblet Squat', '40', '10')
  await page.getByRole('button', { name: 'Finish workout' }).tap()
  await expect(finishPopup(page)).not.toContainText('changed from')
  await finishPopup(page).getByRole('button', { name: 'Keep going' }).tap()

  await add(page, 'Bench Press')
  await page.getByRole('button', { name: 'Finish workout' }).tap()
  await expect(finishPopup(page)).toContainText('This workout changed from Lower Body Strength.')
  await expect(box(page)).not.toBeChecked()
  await box(page).check()
  await page.screenshot({ path: `${shots}/7-finish.png`, animations: 'disabled' })
  await finishPopup(page).getByRole('button', { name: 'Save workout' }).tap()

  await expect(page).toHaveURL(/\/history$/)
  const name = popup(page).getByLabel('Template name', { exact: true })
  await expect(name).toHaveValue('Lower Body Strength 2')
  await expect(popup(page)).toContainText('the original template will remain unchanged')
  await expect(popup(page).getByRole('link', { name: 'Edit Lower Body Strength instead' })).toBeVisible()
  await page.screenshot({ path: `${shots}/8-save-as-template.png`, animations: 'disabled' })
  const save = popup(page).getByRole('button', { name: 'Save template' })
  await name.fill('upper body strength')
  await expect(popup(page).getByRole('alert')).toHaveText('You already have a template with this name.')
  await expect(save).toBeDisabled()
  await name.fill('Lower Body Strength 2')
  await save.tap()
  await expect(page.getByRole('status')).toContainText('Saved Lower Body Strength 2 to Workout templates.')

  // The new one has the exercise, the original does not.
  await open(page, 'Lower Body Strength')
  await expect(row(page, 'Bench Press')).toHaveCount(0)
  await page.locator('#template').selectOption({ label: 'Lower Body Strength 2' })
  await expect(row(page, 'Bench Press')).toBeVisible()
})

test('unticked saves no template; a refresh does not ask again (R31)', async ({ page }) => {
  await open(page, 'Upper Body Strength')
  await saveSet(page, 'Bench Press', '95', '12')
  await add(page, 'Goblet Squat')
  await page.getByRole('button', { name: 'Finish workout' }).tap()
  await finishPopup(page).getByRole('button', { name: 'Save workout' }).tap()
  await expect(page).toHaveURL(/\/history$/)
  await expect(page.getByRole('region', { name: 'This week' })).toBeVisible()
  await expect(popup(page)).toHaveCount(0)

  // Past workout offers it too, in view mode only; Cancel saves nothing.
  await page.getByRole('region', { name: 'This week' }).getByRole('link').first().tap()
  await page.getByRole('button', { name: 'Save as workout template' }).tap()
  await popup(page).getByRole('button', { name: 'Cancel' }).tap()
  await expect(popup(page)).toHaveCount(0)
  await page.getByRole('button', { name: 'Edit', exact: true }).tap()
  await expect(page.getByRole('button', { name: 'Save as workout template' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Done', exact: true }).tap()
  await page.getByRole('button', { name: 'Save as workout template' }).tap()
  await popup(page).getByRole('link', { name: 'Edit Upper Body Strength instead' }).tap()
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Upper Body Strength')
  await page.goto('/workouts')
  await expect(page.getByText('Upper Body Strength 2')).toHaveCount(0)
})

test('a Blank workout can become a template, asked once (R31)', async ({ page }) => {
  await open(page, 'Blank workout')
  await add(page, 'Bench Press')
  await saveSet(page, 'Bench Press', '95', '12')
  await page.getByRole('button', { name: 'Finish workout' }).tap()
  await expect(finishPopup(page)).toContainText('Save this workout as a template for next time?')
  await finishPopup(page).getByLabel('Workout name', { exact: true }).fill('Hotel gym')
  await box(page).check()
  await finishPopup(page).getByRole('button', { name: 'Save workout' }).tap()
  await expect(popup(page).getByLabel('Template name', { exact: true })).toHaveValue('Hotel gym')
  await expect(popup(page)).not.toContainText('original')
  await expect(popup(page).getByRole('link')).toHaveCount(0)
  await page.reload()
  await expect(page.getByRole('region', { name: 'This week' })).toContainText('Hotel gym')
  await expect(popup(page)).toHaveCount(0)
})

test('a deleted template counts as changed, with no link to the original (R31)', async ({ page }) => {
  await open(page, 'Upper Body Strength')
  await saveSet(page, 'Bench Press', '95', '12')
  await page.goto('/workouts')
  await page.getByRole('button', { name: 'Delete Upper Body Strength' }).tap()
  await page.getByRole('alertdialog').getByRole('button', { name: /^Delete/ }).tap()
  await page.goto('/workout')
  await page.getByRole('button', { name: 'Finish workout' }).tap()
  await expect(finishPopup(page)).toContainText('This workout changed from Upper Body Strength.')
  await box(page).check()
  await finishPopup(page).getByRole('button', { name: 'Save workout' }).tap()
  await expect(popup(page).getByLabel('Template name', { exact: true })).toHaveValue('Upper Body Strength 2')
  await expect(popup(page).getByRole('link')).toHaveCount(0)
  await popup(page).getByRole('button', { name: 'Save template' }).tap()
  await expect(page.getByRole('status')).toContainText('Saved Upper Body Strength 2')
})
