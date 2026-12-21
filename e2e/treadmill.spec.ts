import { expect, test, type Page } from '@playwright/test'

// v2 change 2: what the treadmill shows at the end (R11, R15, R20). The numbers
// are from intent/v2/evidence/treadmill-summary-43min.jpg.

const shots = 'test-results/v2-screens'
const cardio = (page: Page) => page.getByRole('dialog', { name: 'Cardio' })
const field = (page: Page, label: string) => cardio(page).getByLabel(label, { exact: true })
const row = (page: Page, name: string) =>
  page.getByRole('region', { name: 'Workout log' }).getByTestId('log-row').filter({ hasText: name })

test('records the treadmill end screen, with pace worked out; Past workout shows every number (R11, R15, R20)', async ({ page }) => {
  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: 'Upper Body Strength' })
  await row(page, 'Hill intervals').tap()
  await expect(cardio(page)).not.toContainText('Pace')
  await field(page, 'Time').fill('43')
  await field(page, 'Distance').fill('2.01')
  await expect(cardio(page)).toContainText('21:24 /mi')
  await field(page, 'Incline avg').fill('4.7')
  await field(page, 'Speed avg').fill('2.8')
  await field(page, 'Speed max').fill('3.0')
  await field(page, 'Elevation gain').fill('523')
  await field(page, 'Note').fill('Hills at 12% for the last 4 intervals')

  // Max below average waits until it is fixed.
  const save = cardio(page).getByRole('button', { name: 'Save cardio' })
  await field(page, 'Incline max').fill('1')
  await expect(cardio(page).getByRole('alert')).toHaveText('Max is lower than average')
  await expect(save).toBeDisabled()
  await field(page, 'Incline max').fill('12.0')
  await expect(cardio(page).getByRole('alert')).toHaveCount(0)
  await page.screenshot({ path: `${shots}/3-cardio-treadmill.png` })
  await save.tap()

  const line = 'Incline 4.7% avg, 12% max · Speed 2.8 mph avg, 3.0 max · Elevation 523 ft · Pace 21:24 /mi'
  await expect(row(page, 'Hill intervals').getByTestId('treadmill-details')).toHaveText(line)
  await expect(row(page, 'Hill intervals')).toContainText('Note: Hills at 12% for the last 4 intervals')

  // Correcting the treadmill workout keeps what was typed from its screen.
  await row(page, 'Hill intervals').tap()
  await expect(field(page, 'Incline max')).toHaveValue('12')
  await field(page, 'Treadmill workout').selectOption('Walk')
  await expect(field(page, 'Incline max')).toHaveValue('12')
  // Outdoor walk has no treadmill screen.
  await field(page, 'Type').selectOption('Outdoor walk')
  await expect(field(page, 'Incline max')).toHaveCount(0)
  await cardio(page).getByRole('button', { name: 'Cancel' }).tap()

  await page.getByRole('button', { name: 'Finish workout' }).tap()
  await page.getByRole('dialog', { name: 'Finish workout' }).getByRole('button', { name: 'Save workout' }).tap()
  await page.getByRole('region', { name: 'This week' }).getByRole('link').first().tap()
  await expect(row(page, 'Hill intervals').getByTestId('treadmill-details')).toHaveText(line)
  await expect(row(page, 'Hill intervals')).toContainText('43 min')
  await page.screenshot({ path: `${shots}/4-past-workout.png` })

  // In km the same record reads in km, km/h and m; saving it again changes nothing.
  await page.goto('/units')
  await page.getByRole('radio', { name: 'Kilometers (km)' }).tap()
  await page.getByRole('button', { name: 'Save units' }).tap()
  await expect(page.getByRole('status')).toContainText('Saved')
  await page.goto('/history')
  await page.getByRole('region', { name: 'This week' }).getByRole('link').first().tap()
  await expect(row(page, 'Hill intervals').getByTestId('treadmill-details')).toContainText('Speed 4.5 km/h avg, 4.8 max · Elevation 159 m')
  await page.getByRole('button', { name: 'Edit', exact: true }).tap()
  await row(page, 'Hill intervals').tap()
  await expect(field(page, 'Elevation gain')).toHaveValue('159')
  await save.tap()
  await page.goto('/units')
  await page.getByRole('radio', { name: 'Miles (mi)' }).tap()
  await page.getByRole('button', { name: 'Save units' }).tap()
  await expect(page.getByRole('status')).toContainText('Saved')
  await page.goto('/history')
  await page.getByRole('region', { name: 'This week' }).getByRole('link').first().tap()
  await expect(row(page, 'Hill intervals').getByTestId('treadmill-details')).toHaveText(line)

  // Next time: time and distance from last time, the treadmill's results empty.
  await page.goto('/workout')
  await row(page, 'Hill intervals').tap()
  await expect(field(page, 'Time')).toHaveValue('43')
  await expect(field(page, 'Distance')).toHaveValue('2.01')
  for (const f of ['Incline avg', 'Incline max', 'Speed avg', 'Speed max', 'Elevation gain', 'Note']) await expect(field(page, f)).toHaveValue('')
})
