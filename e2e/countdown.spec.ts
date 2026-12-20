import { expect, test, type Page } from '@playwright/test'

// E2 Timed exercise countdown (plan 7e; R12), at iPhone size in WebKit, with the
// browser clock mocked. Screenshots go to test-results/e2-timed-countdown for a
// side by side check against design/e2-timed-countdown/.

test.use({ timezoneId: 'America/New_York' })

const shots = 'test-results/e2-timed-countdown'
const at = new Date(2026, 11, 15, 9, 0, 0)
const log = (page: Page) => page.getByRole('region', { name: 'Workout log' })
const logRow = (page: Page, name: string) => log(page).getByTestId('log-row').filter({ hasText: name })
const sheet = (page: Page) => page.getByRole('dialog', { name: 'Sets' })
const time = (page: Page) => sheet(page).getByTestId('countdown-time')
const btn = (page: Page, name: string | RegExp) => sheet(page).getByRole('button', { name })

async function openPlank(page: Page) {
  await page.clock.install({ time: at })
  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: 'Upper Body Strength' })
  await expect(page.getByRole('button', { name: 'Start workout' })).toBeVisible()
  await logRow(page, 'Plank').first().tap()
  await expect(sheet(page)).toBeVisible()
}

async function setTo(page: Page, seconds: number) {
  while ((await time(page).textContent()) !== `0:${String(seconds).padStart(2, '0')}`) {
    await btn(page, 'More time').tap()
  }
}

/** Exercise settings from the set panel (R12, item 10). */
async function switchOneSide(page: Page) {
  await page.getByRole('dialog', { name: 'Sets' }).getByRole('button', { name: 'Exercise settings' }).tap()
  const settings = page.getByRole('dialog', { name: 'Exercise settings' })
  await settings.getByRole('switch', { name: 'One side at a time' }).tap()
  await settings.getByRole('button', { name: 'Save', exact: true }).tap()
  await expect(settings).toBeHidden()
}

test('ready, running, stopped: Start starts the workout; zero waits for Save; Stop early; adjust; Restart (R10, R12)', async ({ page }) => {
  await openPlank(page)
  // No planned time yet: Start waits for one.
  await expect(time(page)).toHaveText('0:00')
  await expect(btn(page, /^Start/)).toBeDisabled()
  await expect(sheet(page).getByTestId('ring-progress')).toHaveCount(0)
  await setTo(page, 45)

  // Set 1: Start, run to zero. Nothing is saved until Save.
  await btn(page, /^Start/).tap()
  await expect(btn(page, 'Stop')).toBeVisible()
  await page.clock.runFor(45_500)
  await expect(time(page)).toHaveText('0:45')
  await expect(sheet(page)).toContainText('held')
  await expect(sheet(page).getByTestId('ring-progress')).toHaveAttribute('data-share', '1.000')
  await expect(sheet(page).getByTestId('set-row-1')).toHaveAttribute('data-placeholder', '')
  await btn(page, 'Save set 1').tap()
  await expect(sheet(page).getByTestId('set-row-1')).toContainText('0:45')

  // Set 2 ready: starts from today's set 1, empty ring, − and +.
  await expect(time(page)).toHaveText('0:45')
  await expect(sheet(page).getByRole('timer', { name: '0:45, Set 2' })).toBeVisible()
  await expect(sheet(page).getByTestId('ring-progress')).toHaveCount(0)
  await expect(btn(page, 'Less time')).toBeVisible()
  await page.screenshot({ path: `${shots}/1-ready.png` })

  // Running: time left from the start time, "of 0:45", Stop in ink, Done disabled, no − or +.
  await btn(page, /^Start/).tap()
  await page.clock.runFor(26_000)
  await expect(time(page)).toHaveText('0:19')
  await expect(sheet(page)).toContainText('of 0:45')
  await expect(sheet(page)).toContainText('Beeps for the last 3 seconds')
  await expect(btn(page, 'Done')).toBeDisabled()
  await expect(btn(page, 'Less time')).toHaveCount(0)
  await expect(btn(page, 'More time')).toHaveCount(0)
  const share = Number(await sheet(page).getByTestId('ring-progress').getAttribute('data-share'))
  expect(share).toBeCloseTo(26 / 45, 1)
  await page.screenshot({ path: `${shots}/2-running.png` })

  // Stop early at 0:38 held; nothing saved yet.
  await page.clock.runFor(12_000)
  await btn(page, 'Stop').tap()
  await expect(time(page)).toHaveText('0:38')
  await expect(sheet(page)).toContainText('held')
  await expect(sheet(page).getByTestId('set-row-2')).toHaveAttribute('data-placeholder', '')
  await expect(btn(page, 'Done')).toBeEnabled()
  await page.screenshot({ path: `${shots}/3-stopped.png` })

  // − and + adjust the held time.
  await btn(page, 'Less time').tap()
  await expect(time(page)).toHaveText('0:33')
  await btn(page, 'More time').tap()
  await btn(page, 'More time').tap()
  await expect(time(page)).toHaveText('0:43')

  // Restart runs the planned time again, from the top.
  await btn(page, 'Restart').tap()
  await expect(time(page)).toHaveText('0:45')
  await page.clock.runFor(10_000)
  await expect(time(page)).toHaveText('0:35')
  await btn(page, 'Stop').tap()
  await btn(page, 'Save set 2').tap()
  await expect(sheet(page).getByTestId('set-row-2')).toContainText('0:10')

  // Start started the workout: Finish shows, not Start workout.
  await btn(page, 'Close').tap()
  await expect(page.getByRole('button', { name: 'Finish workout' })).toBeVisible()
  await expect(logRow(page, 'Plank').first()).toContainText('0:45')
})

test('keeps correct time while the app is away, and shows stopped at zero on return (R12 AC)', async ({ page }) => {
  await openPlank(page)
  await setTo(page, 30)
  await btn(page, /^Start/).tap()
  await page.clock.runFor(5_000)
  await expect(time(page)).toHaveText('0:25')

  // Away for a minute with no ticks: the system time moves, timers do not fire.
  await page.clock.pauseAt(new Date(at.getTime() + 2_000 + 65_000))
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await expect(time(page)).toHaveText('0:30')
  await expect(sheet(page)).toContainText('held')
  await expect(btn(page, 'Save set 1')).toBeVisible()
})

test('a saved time opens held to fix; one side runs Start · Right then Start · Left (R12, E1, E2)', async ({ page }) => {
  await page.clock.install({ time: at })
  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: 'Upper Body Strength' })
  await logRow(page, 'Side Plank').tap()
  await switchOneSide(page)
  await setTo(page, 20)
  await expect(btn(page, 'Start · Right')).toBeVisible()
  await expect(sheet(page).getByRole('timer', { name: '0:20, Set 1 · Right' })).toBeVisible()
  await btn(page, 'Start · Right').tap()
  await page.clock.runFor(20_500)
  await btn(page, 'Save set 1 · Right').tap()
  await expect(btn(page, 'Start · Left')).toBeVisible()
  await expect(time(page)).toHaveText('0:20')
  await btn(page, 'Start · Left').tap()
  await page.clock.runFor(15_000)
  await btn(page, 'Stop').tap()
  await btn(page, 'Save set 1 · Left').tap()
  await expect(logRow(page, 'Side Plank')).toContainText('0:20/0:15')

  // Fixing a saved time needs no new run: Edit opens it held, ready to adjust and save.
  await btn(page, 'Edit set 1 left').tap()
  await expect(time(page)).toHaveText('0:15')
  await expect(btn(page, 'Restart')).toBeVisible()
  await btn(page, 'More time').tap()
  await btn(page, 'Save set 1 · Left').tap()
  await expect(logRow(page, 'Side Plank')).toContainText('0:20')
  await expect(logRow(page, 'Side Plank')).not.toContainText('0:15')
})
