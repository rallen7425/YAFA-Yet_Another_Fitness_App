import { expect, test, type Page } from '@playwright/test'

// v2 change 1: fix an exercise from inside a workout (R1, R7, R13, R30).

const shots = 'test-results/v2-screens'
const log = (page: Page) => page.getByRole('region', { name: 'Workout log' })
const row = (page: Page, name: string) => log(page).getByTestId('log-row').filter({ hasText: name })
const sets = (page: Page) => page.getByRole('dialog', { name: 'Sets' })
const editor = (page: Page) => page.getByRole('dialog', { name: 'Edit Strength' })
const edit = (page: Page) => page.getByRole('dialog', { name: 'Edit exercise' })
const openEditor = (page: Page) => page.getByRole('button', { name: 'Edit Strength' }).tap()

async function finish(page: Page) {
  await page.getByRole('button', { name: 'Finish workout' }).tap()
  await page.getByRole('dialog', { name: 'Finish workout' }).getByRole('button', { name: 'Save workout' }).tap()
  await expect(page).toHaveURL(/\/history$/)
}

test('sets, start and name change from the workout; the template keeps its own sets (R13, R30, R8)', async ({ page }) => {
  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: 'Lower Body Strength' })
  await openEditor(page)
  await expect(editor(page)).toContainText('Changes apply to this workout only.')
  await expect(editor(page)).toContainText('2 sets · Same as last time')
  await page.screenshot({ path: `${shots}/1-section-editor.png`, animations: 'disabled' })

  await editor(page).getByRole('button', { name: /^Goblet Squat/ }).tap()
  await edit(page).getByRole('button', { name: 'More sets' }).tap()
  await edit(page).getByRole('radio', { name: 'Set weight' }).tap()
  const save = edit(page).getByRole('button', { name: 'Save', exact: true })
  await expect(save).toBeDisabled()
  await edit(page).getByLabel('Weight', { exact: true }).fill('40')
  await edit(page).getByLabel('Reps', { exact: true }).fill('10')

  // A name that is taken, in any case, waits until it is fixed.
  const name = edit(page).getByLabel('Name', { exact: true })
  await name.fill('plank')
  await expect(edit(page).getByRole('alert')).toHaveText('You already have an exercise called Plank.')
  await expect(save).toBeDisabled()
  await name.fill('Goblet Squat, DB')
  await page.screenshot({ path: `${shots}/2-edit-exercise.png`, animations: 'disabled' })
  await save.tap()

  // Back in the section editor, then the log.
  await expect(editor(page)).toContainText('3 sets · Start 40 lb ×10')
  await editor(page).getByRole('button', { name: 'Done' }).tap()
  await row(page, 'Goblet Squat, DB').tap()
  await expect(sets(page).getByTestId('set-row-3')).toBeVisible()
  await expect(sets(page).getByLabel('Weight (lb)', { exact: true })).toHaveValue('40')
  await expect(sets(page).getByLabel('Reps', { exact: true })).toHaveValue('10')
  await sets(page).getByRole('button', { name: 'Save set 1' }).tap()
  await sets(page).getByRole('button', { name: 'Save set 2' }).tap()
  await sets(page).getByRole('button', { name: 'Close' }).tap()

  // With sets saved: the type is locked and sets stop at two.
  await openEditor(page)
  await editor(page).getByRole('button', { name: /^Goblet Squat, DB/ }).tap()
  await expect(edit(page).getByLabel('Type', { exact: true })).toBeDisabled()
  await edit(page).getByRole('button', { name: 'Fewer sets' }).tap()
  await expect(edit(page).getByRole('button', { name: 'Fewer sets' })).toBeDisabled()
  await expect(edit(page)).toContainText('2 sets saved today, so at least 2')

  // Remove asks first, because sets would go with it.
  await edit(page).getByRole('button', { name: 'Remove from this workout' }).tap()
  await expect(edit(page)).toContainText('Remove Goblet Squat, DB and its 2 saved sets?')
  await edit(page).getByRole('button', { name: 'Keep' }).tap()
  await edit(page).getByRole('button', { name: 'Close' }).tap()
  await editor(page).getByRole('button', { name: 'Done' }).tap()
  await finish(page)

  // The template: the new name, its own 2 sets and no start weight.
  await page.goto('/workouts')
  await page.getByRole('button', { name: 'Edit Lower Body Strength' }).tap()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Edit template' }).tap()
  const tpl = page.getByRole('region', { name: 'Template exercises' }).getByRole('button', { name: /^Goblet Squat, DB/ })
  await expect(tpl).toContainText('2')
  await expect(tpl).not.toContainText('40')

  // Renaming from the template says it applies everywhere, and Last follows it (R1, R7).
  await tpl.tap()
  const panel = page.getByRole('dialog', { name: 'Exercise in template' })
  await expect(panel).toContainText('apply everywhere this exercise is used')
  await expect(panel.getByRole('button', { name: 'Fewer sets' })).toBeVisible()
  await panel.getByLabel('Name', { exact: true }).fill('Goblet Squat 2')
  await page.screenshot({ path: `${shots}/7-template-exercise.png`, animations: 'disabled' })
  await panel.getByRole('button', { name: 'Save', exact: true }).tap()
  await page.getByRole('button', { name: 'Save template' }).tap()
  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: 'Lower Body Strength' })
  await expect(row(page, 'Goblet Squat 2')).toContainText('40 ×10')
})

test('Past workout Edit opens the same panel and says this workout; cardio opens the cardio panel (R20, R30)', async ({ page }) => {
  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: 'Upper Body Strength' })
  await row(page, 'Bench Press').tap()
  await sets(page).getByLabel('Weight (lb)', { exact: true }).fill('95')
  await sets(page).getByLabel('Reps', { exact: true }).fill('12')
  await sets(page).getByRole('button', { name: 'Save set 1' }).tap()
  await sets(page).getByRole('button', { name: 'Close' }).tap()
  await finish(page)
  await page.getByRole('region', { name: 'This week' }).getByRole('link').first().tap()
  await page.getByRole('button', { name: 'Edit', exact: true }).tap()

  await openEditor(page)
  await editor(page).getByRole('button', { name: /^Bench Press/ }).tap()
  await expect(edit(page)).toContainText('Type is locked while sets are saved in this workout.')
  await expect(edit(page)).not.toContainText(/today/i)
  await edit(page).getByRole('button', { name: 'Remove from this workout' }).tap()
  await edit(page).getByRole('button', { name: 'Remove', exact: true }).tap()
  await expect(editor(page).getByRole('button', { name: /^Bench Press/ })).toHaveCount(0)
  await editor(page).getByRole('button', { name: 'Done' }).tap()

  await page.getByRole('button', { name: 'Edit Cardio' }).tap()
  const cardioEditor = page.getByRole('dialog', { name: 'Edit Cardio' })
  await cardioEditor.getByRole('button', { name: /^(Treadmill|Hill)/ }).tap()
  const cardio = page.getByRole('dialog', { name: 'Cardio', exact: true })
  await cardio.getByRole('button', { name: 'Cancel' }).tap()
  await expect(cardioEditor).toBeVisible()
})
