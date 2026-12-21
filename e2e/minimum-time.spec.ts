import { expect, test, type Page } from '@playwright/test'

// v2 change 3: a workout counts toward the workouts goal only at the minimum
// time or longer (R19, R24, R25, R32). 2026-12-09 is a Wednesday.

const shots = 'test-results/v2-screens'
const day = (d: number) => new Date(2026, 11, d, 18)

async function record(page: Page, on: Date, minutes: string) {
  await page.clock.setFixedTime(on)
  await page.goto('/workout')
  await page.getByRole('region', { name: 'Workout log' }).getByTestId('log-row').filter({ hasText: 'Jumping Jacks' }).tap()
  const sets = page.getByRole('dialog', { name: 'Sets' })
  await sets.getByLabel('Reps', { exact: true }).fill('20')
  await sets.getByRole('button', { name: 'Save set 1' }).tap()
  await sets.getByRole('button', { name: 'Close' }).tap()
  await page.getByRole('button', { name: 'Finish workout' }).tap()
  const finish = page.getByRole('dialog', { name: 'Finish workout' })
  await finish.getByLabel('Time', { exact: true }).fill(minutes)
  await finish.getByRole('button', { name: 'Save workout' }).tap()
  await expect(page).toHaveURL(/\/history$/)
}

test('a short workout adds its minutes but does not count; changing the minimum recounts every week (R19, R24, R25, R32)', async ({ page }) => {
  // The first log opens Blank until a template has been used.
  await page.clock.setFixedTime(day(3))
  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: 'Lower Body Strength' })
  await record(page, day(3), '15')
  await record(page, day(8), '12')
  await record(page, day(9), '25')

  const thisWeek = page.getByRole('region', { name: 'This week' })
  const lastWeek = page.getByRole('region', { name: 'Last week' })
  await expect(thisWeek).toContainText('1 of 3 workouts')
  await expect(lastWeek).toContainText('0 of 3 workouts')
  const short = thisWeek.getByRole('link').filter({ hasText: '12 min' })
  await expect(short).toContainText('Not counted, under 20 min')
  await expect(thisWeek.getByRole('link').filter({ hasText: '25 min' })).not.toContainText('Not counted')
  await expect(page.getByText('Workouts under 20 min don’t count toward the workouts goal. Change it in Weekly goals.')).toBeVisible()
  await page.screenshot({ path: `${shots}/6-history.png`, fullPage: true })

  await page.goto('/')
  const goals = page.getByRole('region', { name: 'Weekly goals' })
  await expect(goals.getByRole('img', { name: 'Workouts: 1 of 3' })).toBeVisible()
  await expect(goals.getByRole('img', { name: 'Time: 37 of 150 min' })).toBeVisible()
  // The chart's average is over both saved workouts, not only the counted one.
  await expect(page.getByText('Avg 19 min per workout')).toBeVisible()

  await page.goto('/goals')
  const minimum = page.getByLabel('Minimum workout time', { exact: true })
  await expect(minimum).toHaveValue('20')
  await page.screenshot({ path: `${shots}/5-weekly-goals.png`, fullPage: true })
  await minimum.fill('')
  await expect(page.getByRole('button', { name: 'Save goals' })).toBeDisabled()
  await minimum.fill('10')
  await page.getByRole('button', { name: 'Save goals' }).tap()
  await expect(page.getByRole('status')).toContainText('Saved')

  await page.goto('/history')
  await expect(thisWeek).toContainText('2 of 3 workouts')
  await expect(lastWeek).toContainText('1 of 3 workouts')
  await expect(page.getByText('Not counted')).toHaveCount(0)
  await expect(page.getByText(/don’t count toward/)).toHaveCount(0)

  // With the goal off, the field is greyed out and nothing is marked.
  await page.goto('/goals')
  await minimum.fill('60')
  await page.getByRole('switch', { name: 'Workouts goal' }).tap()
  await expect(minimum).toBeDisabled()
  await page.getByRole('button', { name: 'Save goals' }).tap()
  await expect(page.getByRole('status')).toContainText('Saved')
  await page.goto('/history')
  await expect(thisWeek).toContainText('2 workouts')
  await expect(page.getByText('Not counted')).toHaveCount(0)
})
