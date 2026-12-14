import { expect, test } from '@playwright/test'

const routes: { path: string; heading: string | RegExp }[] = [
  // Home greets by time of day (R18, M4).
  { path: '/', heading: /^Good (morning|afternoon|evening)/ },
  { path: '/workouts', heading: 'Workouts' },
  { path: '/history', heading: 'History' },
  { path: '/weight', heading: 'Weight' },
]

for (const { path, heading } of routes) {
  test(`loads ${path} directly with the bottom bar`, async ({ page }) => {
    const response = await page.goto(path)
    expect(response?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1, name: heading, exact: typeof heading === 'string' })).toBeVisible()

    const nav = page.getByRole('navigation', { name: 'Main' })
    await expect(nav).toBeVisible()
    for (const name of ['Home', 'Workouts', 'Start workout', 'History', 'Menu']) {
      const item = nav.getByRole(name === 'Menu' ? 'button' : 'link', { name, exact: true })
      await expect(item).toBeVisible()
      const box = await item.boundingBox()
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44)
    }

    // Nothing scrolls sideways at 390px.
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(0)
  })
}

test('loads /workout directly, with a back button instead of the bottom bar', async ({ page }) => {
  const response = await page.goto('/workout')
  expect(response?.status()).toBe(200)
  await expect(page.getByRole('heading', { level: 1, name: 'Workout', exact: true })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0)
  await page.getByRole('link', { name: 'Back to Home' }).tap()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible()
})

test('bottom bar navigates between screens', async ({ page }) => {
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Main' })
  await nav.getByRole('link', { name: 'History', exact: true }).tap()
  await expect(page).toHaveURL(/\/history$/)
  await nav.getByRole('button', { name: 'Menu' }).tap()
  await expect(page.getByRole('menu', { name: 'Menu' })).toBeVisible()
  await page.getByTestId('menu-backdrop').tap({ position: { x: 20, y: 20 } })
  await expect(page.getByRole('menu', { name: 'Menu' })).toHaveCount(0)
  await nav.getByRole('link', { name: 'Start workout' }).tap()
  await expect(page).toHaveURL(/\/workout$/)
})

test('serves the web app manifest for Home Screen install', async ({ page }) => {
  await page.goto('/')
  const href = await page.locator('link[rel="manifest"]').getAttribute('href')
  expect(href).toBeTruthy()
  const res = await page.request.get(href ?? '')
  expect(res.ok()).toBe(true)
  const manifest = await res.json()
  expect(manifest.display).toBe('standalone')
  expect(manifest.short_name).toBe('YAFA Fitness')
})
