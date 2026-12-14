import { expect, test, type Page } from '@playwright/test'

// M5: Menu, Weekly goals, Profile, Units, About and the Add to Home Screen tip
// (spec 3.7 to 3.9, R3, R23 to R26), at iPhone size in WebKit.

test.use({ timezoneId: 'America/New_York' })

const shots = 'test-results/m5-screens'
const logRow = (page: Page, name: string) =>
  page.getByRole('region', { name: 'Workout log' }).getByTestId('log-row').filter({ hasText: name })

async function openMenu(page: Page) {
  await page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: 'Menu' }).tap()
  return page.getByRole('menu', { name: 'Menu' })
}

async function recordBench(page: Page, weight: string) {
  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: 'Upper Body Strength' })
  await logRow(page, 'Bench Press').tap()
  const sets = page.getByRole('dialog', { name: 'Sets' })
  await sets.getByLabel('Weight (lb)', { exact: true }).fill(weight)
  await sets.getByLabel('Reps', { exact: true }).fill('10')
  await sets.getByRole('button', { name: 'Save set 1' }).tap()
  await sets.getByRole('button', { name: 'Close' }).tap()
  await page.getByRole('button', { name: 'Finish workout' }).tap()
  const finish = page.getByRole('dialog', { name: 'Finish workout' })
  await finish.getByLabel('Time', { exact: true }).fill('45')
  await finish.getByRole('button', { name: 'Save workout' }).tap()
  await expect(page).toHaveURL(/\/history$/)
}

test('the Menu lists its items in order, opens each, and closes when tapped outside (R23)', async ({ page }) => {
  await page.goto('/')
  let menu = await openMenu(page)
  await expect(menu.getByRole('menuitem')).toHaveText([
    'Profile',
    'Weekly goals',
    'Workout templates',
    'Record weight',
    'Units',
    'About YAFA',
  ])
  await page.screenshot({ path: `${shots}/1-menu.png` })
  await page.getByTestId('menu-backdrop').tap({ position: { x: 20, y: 20 } })
  await expect(menu).toHaveCount(0)

  const targets: [string, RegExp, string][] = [
    ['Profile', /\/profile$/, 'Profile'],
    ['Weekly goals', /\/goals$/, 'Weekly goals'],
    ['Workout templates', /\/workouts$/, 'Workouts'],
    ['Record weight', /\/weight$/, 'Weight'],
    ['Units', /\/units$/, 'Units'],
    ['About YAFA', /\/about$/, 'About YAFA'],
  ]
  for (const [item, url, heading] of targets) {
    menu = await openMenu(page)
    await menu.getByRole('menuitem', { name: item }).tap()
    await expect(page).toHaveURL(url)
    await expect(page.getByRole('heading', { level: 1, name: heading, exact: true })).toBeVisible()
    await expect(menu).toHaveCount(0)
  }
})

test('Weekly goals: targets, on/off and week start drive Home and History (R24, R25)', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 9, 18))
  await recordBench(page, '100')

  await page.goto('/goals')
  await page.getByRole('switch', { name: 'Workouts per week' }).tap()
  await expect(page.getByRole('switch', { name: 'Workouts per week' })).toHaveAttribute('aria-checked', 'false')
  await page.getByLabel('Minutes per week', { exact: true }).fill('120')
  await page.getByLabel('Active Calories per week', { exact: true }).fill('2000')
  await page.getByLabel('Week starts on', { exact: true }).selectOption('1')
  await page.screenshot({ path: `${shots}/2-goals.png` })
  await page.getByRole('button', { name: 'Save goals' }).tap()
  await expect(page.getByRole('status')).toContainText('Saved')

  await page.goto('/')
  const goals = page.getByRole('region', { name: 'Weekly goals' })
  await expect(goals).toContainText('Weekly goals · Mon–Sun')
  await expect(goals.getByRole('img', { name: /^Workouts/ })).toHaveCount(0)
  await expect(goals.getByRole('img', { name: 'Time: 45 of 120 min' })).toBeVisible()
  await expect(goals.getByRole('img', { name: 'Active Cal: 0 of 2,000' })).toBeVisible()

  await page.goto('/history')
  await expect(page.getByRole('region', { name: 'This week' })).toContainText('1 workout')
  await expect(page.getByRole('region', { name: 'This week' })).not.toContainText(' of ')

  // Turned back on, the count returns.
  await page.goto('/goals')
  await page.getByRole('switch', { name: 'Workouts per week' }).tap()
  await page.getByLabel('Workouts per week', { exact: true }).fill('4')
  await page.getByRole('button', { name: 'Save goals' }).tap()
  await page.goto('/history')
  await expect(page.getByRole('region', { name: 'This week' })).toContainText('1 of 4 workouts')
})

test('Units: kg and km show converted values; stored values do not change (R3, R25)', async ({ page }) => {
  await recordBench(page, '100')
  await page.goto('/weight')
  await page.getByLabel('Pounds', { exact: true }).fill('220')
  await page.getByRole('button', { name: 'Save weight' }).tap()

  await page.goto('/units')
  await page.getByRole('radio', { name: 'Kilograms (kg)' }).tap()
  await page.getByRole('radio', { name: 'Kilometers (km)' }).tap()
  await page.screenshot({ path: `${shots}/3-units.png` })
  await page.getByRole('button', { name: 'Save units' }).tap()
  await expect(page.getByRole('status')).toContainText('Saved')

  await page.goto('/weight')
  await expect(page.getByLabel('Kilograms', { exact: true })).toHaveValue('99.8')
  await page.goto('/workout')
  await expect(logRow(page, 'Bench Press')).toContainText('45.4 ×10')
  await logRow(page, 'Bench Press').tap()
  await expect(page.getByRole('dialog', { name: 'Sets' }).getByLabel('Weight (kg)', { exact: true })).toBeVisible()
  await page.getByRole('dialog', { name: 'Sets' }).getByRole('button', { name: 'Close' }).tap()

  // Back to lb: the original numbers, unchanged.
  await page.goto('/units')
  await page.getByRole('radio', { name: 'Pounds (lb)' }).tap()
  await page.getByRole('button', { name: 'Save units' }).tap()
  await page.goto('/weight')
  await expect(page.getByLabel('Pounds', { exact: true })).toHaveValue('220')
  await page.goto('/workout')
  await expect(logRow(page, 'Bench Press')).toContainText('100 ×10')
})

test('Profile name greets on Home; About shows the version and where data is kept (R25)', async ({ page }) => {
  await page.goto('/profile')
  await page.getByLabel('Name', { exact: true }).fill('Alex')
  await page.getByRole('button', { name: 'Save' }).tap()
  await expect(page.getByRole('status')).toContainText('Saved')
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/, Alex$/)

  await page.goto('/about')
  await expect(page.getByText(/^Version \d+\.\d+\.\d+/)).toBeVisible()
  await expect(page.getByText('Your data is stored only on this phone.')).toBeVisible()
  await page.screenshot({ path: `${shots}/4-about.png` })
})

test('the Add to Home Screen tip shows once in Safari (R26, F2)', async ({ page }) => {
  await page.goto('/')
  const tip = page.getByRole('region', { name: 'Add YAFA to your Home Screen' })
  await expect(tip).toBeVisible()
  await expect(tip).toContainText('Share')
  await page.screenshot({ path: `${shots}/5-install-tip.png` })
  await tip.getByRole('button', { name: 'Got it' }).tap()
  await expect(tip).toHaveCount(0)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(tip).toHaveCount(0)
})

test('the tip does not show in the Home Screen app', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }))
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Add YAFA to your Home Screen' })).toHaveCount(0)
})
