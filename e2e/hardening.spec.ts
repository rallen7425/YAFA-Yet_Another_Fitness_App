import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

// M6 hardening: accessibility (R29), offline use at the gym, and no network
// traffic beyond the app itself (R27), at iPhone size in WebKit.

test.use({ timezoneId: 'America/New_York' })

const logRow = (page: Page, name: string) =>
  page.getByRole('region', { name: 'Workout log' }).getByTestId('log-row').filter({ hasText: name })

async function recordOne(page: Page) {
  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: 'Upper Body Strength' })
  await logRow(page, 'Bench Press').tap()
  const sets = page.getByRole('dialog', { name: 'Sets' })
  await sets.getByLabel('Weight (lb)', { exact: true }).fill('95')
  await sets.getByLabel('Reps', { exact: true }).fill('10')
  await sets.getByRole('button', { name: 'Save set 1' }).tap()
  await sets.getByRole('button', { name: 'Close' }).tap()
  await page.getByRole('button', { name: 'Finish workout' }).tap()
  const finish = page.getByRole('dialog', { name: 'Finish workout' })
  await finish.getByLabel('Time', { exact: true }).fill('45')
  await finish.getByLabel('Active Cal', { exact: true }).fill('350')
  await finish.getByRole('button', { name: 'Save workout' }).tap()
  await expect(page).toHaveURL(/\/history$/)
}

/** R29 checks on what is on screen now: axe (WCAG 2 A and AA, contrast included), 44px targets, 16px inputs, no sideways scroll. */
async function check(page: Page, where: string) {
  await page.waitForTimeout(350) // let sheets finish sliding in
  // Unsaved set rows are placeholders in the lighter grey #8B93A0, accepted in plan 7b
  // (feedback 2026-12-15); they hold no information that is not in the steppers.
  const axe = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .exclude('[data-placeholder]')
    .analyze()
  const problems = axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)
  expect.soft(problems, `axe on ${where}`).toEqual([])

  const small = await page.evaluate(() => {
    const out: string[] = []
    const visible = (el: Element) => {
      const r = el.getBoundingClientRect()
      const s = getComputedStyle(el)
      return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && !el.closest('[aria-hidden="true"], .sr-only')
    }
    const layers = document.querySelectorAll('[role=dialog], [role=alertdialog], [role=menu]')
    const root = layers[layers.length - 1] ?? document
    for (const el of root.querySelectorAll('button, a[href], select, input:not([type=hidden]), [role=switch], [role=radio]')) {
      if (!visible(el) || el.classList.contains('sr-only')) continue
      const r = el.getBoundingClientRect()
      const name = (el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 30)
      if (r.height < 43.5) out.push(`${el.tagName.toLowerCase()} "${name}" ${Math.round(r.width)}x${Math.round(r.height)}`)
      if (el.matches('input, select') && parseFloat(getComputedStyle(el).fontSize) < 16) out.push(`${name} font ${getComputedStyle(el).fontSize}`)
    }
    if (document.documentElement.scrollWidth > window.innerWidth) out.push('scrolls sideways')
    return out
  })
  expect.soft(small, `touch targets and inputs on ${where}`).toEqual([])
}

/** Exercise settings from the set panel (R12, item 10). */
async function switchOneSide(page: Page) {
  await page.getByRole('dialog', { name: 'Sets' }).getByRole('button', { name: 'Exercise settings' }).tap()
  const settings = page.getByRole('dialog', { name: 'Exercise settings' })
  await settings.getByRole('switch', { name: 'One side at a time' }).tap()
  await settings.getByRole('button', { name: 'Save', exact: true }).tap()
  await expect(settings).toBeHidden()
}

test('every screen and panel passes the accessibility checks (R29)', async ({ page }) => {
  test.setTimeout(120_000)
  await recordOne(page)
  // A weight entry, so the weight row, card, chart and list are checked too.
  await page.goto('/weight')
  await page.getByLabel('Pounds', { exact: true }).fill('216')
  await page.getByRole('button', { name: 'Save weight' }).tap()
  await page.getByLabel('Date', { exact: true }).fill('2026-12-01')
  await page.getByLabel('Pounds', { exact: true }).fill('218')
  await page.getByRole('button', { name: 'Save weight' }).tap()

  for (const path of ['/', '/workouts', '/history', '/weight', '/goals', '/profile', '/units', '/about']) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await check(page, path)
  }

  await page.goto('/')
  await page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: 'Menu' }).tap()
  await check(page, 'Menu')

  await page.goto('/history')
  await page.getByRole('region', { name: 'This week' }).getByRole('link').first().tap()
  await expect(page.getByRole('button', { name: 'Edit', exact: true })).toBeVisible()
  await check(page, 'Past workout')
  await page.getByRole('button', { name: 'Edit', exact: true }).tap()
  await check(page, 'Past workout, Edit')
  await page.getByRole('button', { name: 'Edit Watch numbers' }).tap()
  await check(page, 'Watch numbers')

  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: 'Upper Body Strength' })
  await check(page, 'Workout log')
  await page.getByRole('button', { name: 'Change workout name' }).tap()
  await check(page, 'Workout log, naming')
  await page.getByLabel('Workout name', { exact: true }).press('Enter')
  await logRow(page, 'Bench Press').tap()
  await check(page, 'Set panel')
  await page.getByRole('dialog', { name: 'Sets' }).getByRole('button', { name: 'Close' }).tap()
  // E1 and E2: a one-side Timed exercise, and the countdown's three states.
  const sets = page.getByRole('dialog', { name: 'Sets' })
  await logRow(page, 'Side Plank').tap()
  await sets.getByRole('button', { name: 'Exercise settings' }).tap()
  await check(page, 'Exercise settings')
  await page.getByRole('dialog', { name: 'Exercise settings' }).getByRole('button', { name: 'Close' }).tap()
  await switchOneSide(page)
  await sets.getByRole('button', { name: 'More time' }).tap()
  await check(page, 'Set panel, one side, countdown ready')
  await sets.getByRole('button', { name: /^Start/ }).tap()
  await check(page, 'Countdown running')
  await sets.getByRole('button', { name: 'Stop' }).tap()
  await check(page, 'Countdown stopped')
  await sets.getByRole('button', { name: 'Close' }).tap()
  await check(page, 'Workout log with R+L tag')
  await logRow(page, 'Hill intervals').tap()
  await check(page, 'Cardio panel')
  await page.getByRole('dialog', { name: 'Cardio' }).getByRole('button', { name: 'Close' }).tap()
  await page.getByRole('button', { name: 'Add exercise' }).tap()
  await check(page, 'Add exercise')
  await page.getByRole('dialog', { name: 'Add exercise' }).getByRole('button', { name: 'Close' }).tap()
  await page.getByRole('button', { name: 'Edit strength list' }).tap()
  await check(page, 'Section editor')
  await page.getByRole('dialog', { name: 'Edit Strength' }).getByRole('button', { name: 'Close' }).tap()
  // The countdown's Start already started the workout (R10).
  await page.getByRole('button', { name: 'Finish workout' }).tap()
  await check(page, 'Finish pop-up')

  await page.goto('/workouts')
  await page.getByRole('button', { name: 'Delete Upper Body Strength' }).tap()
  await check(page, 'Delete prompt')
  await page.getByRole('alertdialog').getByRole('button', { name: 'Cancel' }).tap()
  await page.getByRole('button', { name: 'Edit Upper Body Strength' }).tap()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Edit template' }).tap()
  await check(page, 'Template editor')
  await page.getByRole('region', { name: 'Template exercises' }).getByRole('button', { name: /^Bench Press/ }).tap()
  await check(page, 'Template exercise panel')
})

test('works offline once opened: a workout can be recorded with no signal', async ({ page, context }) => {
  await page.goto('/')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)

  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await recordOne(page)
  await expect(page.getByRole('region', { name: 'This week' })).toContainText('Upper Body Strength')
  await page.goto('/weight')
  await expect(page.getByRole('heading', { name: 'Weight', level: 1 })).toBeVisible()
  await context.setOffline(false)
})

test('sends nothing off the phone: every request stays on the app’s own address (R27)', async ({ page, baseURL }) => {
  const origin = new URL(baseURL ?? 'http://localhost').origin
  const elsewhere: string[] = []
  page.on('request', (r) => {
    const url = new URL(r.url())
    if (url.protocol.startsWith('http') && url.origin !== origin) elsewhere.push(r.url())
  })
  await recordOne(page)
  for (const path of ['/', '/workouts', '/weight', '/goals', '/about']) await page.goto(path)
  expect(elsewhere).toEqual([])
})
