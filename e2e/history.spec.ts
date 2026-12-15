import { expect, test, type Page } from '@playwright/test'

// M4: Home, History, Past workout and Weight (spec 3.4 to 3.6), at iPhone size in WebKit.
// The browser clock is fixed to chosen days so workouts land in known weeks.
// 2026-12-06 is a Sunday; weeks start on Sunday by default.

test.use({ timezoneId: 'America/New_York' })

const shots = 'test-results/m4-screens'
const day = (d: number, hour = 18) => new Date(2026, 11, d, hour)
// Rows are buttons in the log and while editing, and plain rows when a past workout is read-only.
const logRow = (page: Page, name: string) =>
  page.getByRole('region', { name: 'Workout log' }).getByTestId('log-row').filter({ hasText: name })

interface Rec {
  on: Date
  template: 'Upper Body Strength' | 'Lower Body Strength'
  exercise: string
  weight: string
  minutes: string
  cal: string
  hr: string
}

async function record(page: Page, r: Rec) {
  await page.clock.setFixedTime(r.on)
  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: r.template })
  await logRow(page, r.exercise).tap()
  const sets = page.getByRole('dialog', { name: 'Sets' })
  await sets.getByLabel('Weight (lb)', { exact: true }).fill(r.weight)
  await sets.getByLabel('Reps', { exact: true }).fill('10')
  await sets.getByRole('button', { name: 'Save set 1' }).tap()
  await sets.getByRole('button', { name: 'Close' }).tap()
  await page.getByRole('button', { name: 'Finish workout' }).tap()
  const finish = page.getByRole('dialog', { name: 'Finish workout' })
  await finish.getByLabel('Time', { exact: true }).fill(r.minutes)
  await finish.getByLabel('Active Cal', { exact: true }).fill(r.cal)
  await finish.getByLabel('Avg heart rate', { exact: true }).fill(r.hr)
  await finish.getByRole('button', { name: 'Save workout' }).tap()
  await expect(page).toHaveURL(/\/history$/)
}

async function recordFive(page: Page) {
  const upper = { template: 'Upper Body Strength', exercise: 'Bench Press' } as const
  const lower = { template: 'Lower Body Strength', exercise: 'Goblet Squat' } as const
  await record(page, { ...upper, on: day(1), weight: '90', minutes: '50', cal: '395', hr: '125' })
  await record(page, { ...lower, on: day(3), weight: '40', minutes: '45', cal: '340', hr: '120' })
  await record(page, { ...upper, on: day(7), weight: '95', minutes: '44', cal: '350', hr: '128' })
  await record(page, { ...upper, on: day(9), weight: '100', minutes: '52', cal: '410', hr: '130' })
  await record(page, { ...lower, on: day(10), weight: '45', minutes: '48', cal: '380', hr: '122' })
  await page.clock.setFixedTime(day(11, 17))
}

test('History groups workouts by week with the goal count; Past workout shows that day (R19, R20)', async ({ page }) => {
  await recordFive(page)
  await page.goto('/history')

  const thisWeek = page.getByRole('region', { name: 'This week' })
  await expect(thisWeek).toContainText('3 of 3 workouts')
  await expect(thisWeek.getByRole('link')).toHaveCount(3)
  const first = thisWeek.getByRole('link').first()
  await expect(first).toContainText('Thu')
  await expect(first).toContainText('Dec 10')
  await expect(first).toContainText('Lower Body Strength')
  await expect(first).toContainText('48 min · 380 cal · 1 exercise')
  const lastWeek = page.getByRole('region', { name: 'Last week' })
  await expect(lastWeek).toContainText('2 of 3 workouts')
  await page.screenshot({ path: `${shots}/1-history.png`, fullPage: true })

  // Past workout for Mon, Dec 7: its own sets, and Last is the session before it (Dec 1), not after.
  await thisWeek.getByRole('link').filter({ hasText: 'Dec 7' }).tap()
  await expect(page).toHaveURL(/\/history\/.+/)
  await expect(page.getByRole('heading', { name: 'Upper Body Strength' })).toBeVisible()
  await expect(page.getByText('Mon, Dec 7')).toBeVisible()
  const tiles = page.getByRole('group', { name: 'Watch summary' })
  await expect(tiles).toContainText('44 min')
  await expect(tiles).toContainText('350')
  await expect(tiles).toContainText('128 bpm')
  const log = page.getByRole('region', { name: 'Workout log' })
  await expect(log.getByText('Dec 7', { exact: true }).first()).toBeVisible()
  await expect(logRow(page, 'Bench Press')).toContainText('90 ×10')
  await expect(logRow(page, 'Bench Press')).toContainText('95 ×10')
  await expect(logRow(page, 'Bench Press')).not.toContainText('100 ×10')
  await page.screenshot({ path: `${shots}/2-past-workout.png`, fullPage: true })

  // Read-only until Edit.
  await logRow(page, 'Bench Press').tap()
  await expect(page.getByRole('dialog', { name: 'Sets' })).toHaveCount(0)

  // Edit fixes a set with the same set panel.
  await page.getByRole('button', { name: 'Edit', exact: true }).tap()
  await logRow(page, 'Bench Press').tap()
  const sets = page.getByRole('dialog', { name: 'Sets' })
  await sets.getByRole('button', { name: 'Edit set 1' }).tap()
  await sets.getByLabel('Weight (lb)', { exact: true }).fill('97.5')
  await sets.getByRole('button', { name: 'Save set 1' }).tap()
  await sets.getByRole('button', { name: 'Close' }).tap()
  await expect(logRow(page, 'Bench Press')).toContainText('97.5 ×10')
  await page.getByRole('button', { name: 'Done', exact: true }).tap()

  // Still saved and in History.
  await page.getByRole('link', { name: 'Back to History' }).tap()
  await expect(page.getByRole('region', { name: 'This week' })).toContainText('3 of 3 workouts')
})

test('Home shows weekly goal rings, the activity chart and the latest workout (R18, R24)', async ({ page }) => {
  await recordFive(page)
  await page.goto('/')
  const goals = page.getByRole('region', { name: 'Weekly goals' })
  await expect(goals.getByRole('img', { name: 'Workouts: 3 of 3' })).toBeVisible()
  await expect(goals.getByRole('img', { name: 'Time: 144 of 150 min' })).toBeVisible()
  await expect(goals.getByRole('img', { name: 'Active Cal: 1,140 of 1,500' })).toBeVisible()

  const chart = page.getByRole('region', { name: 'Activity' })
  await expect(chart).toContainText('This week · Dec 6–12')
  await expect(chart).toContainText('144 min')
  await chart.getByRole('button', { name: 'Active Cal' }).tap()
  await expect(chart).toContainText('1,140 Active Cal')
  await chart.getByRole('button', { name: 'Previous week' }).tap()
  await expect(chart).toContainText('Nov 29–Dec 5')
  await expect(chart).toContainText('735 Active Cal')
  await chart.getByRole('button', { name: 'Next week' }).tap()

  const latest = page.getByRole('region', { name: 'Latest workout' })
  await expect(latest).toContainText('Lower Body Strength')
  await expect(latest).toContainText('Thu, Dec 10 · 48 min · 380 cal')
  await page.screenshot({ path: `${shots}/3-home.png`, fullPage: true })
  await latest.getByRole('link', { name: 'All' }).tap()
  await expect(page).toHaveURL(/\/history$/)
})

test('records weight on any day; Home, History and the list follow (R18, R19, R22)', async ({ page }) => {
  await page.clock.setFixedTime(day(11, 8))
  await page.goto('/')
  await page.getByRole('link', { name: /^Weight/ }).tap()
  await expect(page).toHaveURL(/\/weight$/)

  await page.getByLabel('Date', { exact: true }).fill('2026-12-04')
  await page.getByLabel('Pounds', { exact: true }).fill('216')
  await page.getByRole('button', { name: 'Save weight' }).tap()
  await expect(page.getByRole('status')).toContainText('Recorded for Fri, Dec 4')
  await expect(page.getByRole('button', { name: 'Saved' })).toBeDisabled()

  await page.getByLabel('Date', { exact: true }).fill('2026-12-11')
  // Starts from the last entry.
  await expect(page.getByLabel('Pounds', { exact: true })).toHaveValue('216')
  await page.getByRole('button', { name: 'Decrease weight' }).tap()
  await expect(page.getByLabel('Pounds', { exact: true })).toHaveValue('215.8')
  await page.getByLabel('Pounds', { exact: true }).fill('214.6')
  await page.getByRole('button', { name: 'Save weight' }).tap()
  await expect(page.getByRole('status')).toContainText('Recorded for Fri, Dec 11')

  const list = page.getByRole('list', { name: 'Weight entries' })
  await expect(list.getByRole('button').nth(0)).toContainText('Dec 11')
  await expect(list.getByRole('button').nth(0)).toContainText('214.6')
  await expect(list.getByRole('button').nth(0)).toContainText('−1.4')
  await expect(list.getByRole('button').nth(1)).toContainText('216')
  await page.screenshot({ path: `${shots}/4-weight.png`, fullPage: true })

  await page.getByRole('link', { name: 'Back to Home' }).tap()
  const row = page.getByRole('link', { name: /^Weight/ })
  await expect(row).toContainText('214.6')
  await expect(row).toContainText('−1.4 lb')

  await page.goto('/history')
  const card = page.getByRole('link', { name: /^Weight/ })
  await expect(card).toContainText('214.6')
  await expect(card).toContainText('−1.4 lb since Dec 4')
})
