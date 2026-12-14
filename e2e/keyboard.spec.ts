import { expect, test, type Locator, type Page } from '@playwright/test'

// Feedback round 2: with the iPhone keyboard up, only about 460px of the
// 844px screen is left above it (keyboard, suggestions and the form bar).
// A test browser has no keyboard, so the viewport is set to that height.
// The panel must show the field being typed in and its Add button there,
// without scrolling.

const ABOVE_KEYBOARD = { width: 390, height: 460 }

async function fullyVisible(el: Locator) {
  await expect(el).toBeVisible()
  const box = await el.boundingBox()
  if (!box) throw new Error('element has no box')
  expect(box.y).toBeGreaterThanOrEqual(0)
  expect(box.y + box.height).toBeLessThanOrEqual(ABOVE_KEYBOARD.height)
  // Nothing (a clipping scroll area or the panel edge) hides its middle.
  const hit = await el.evaluate((node) => {
    const r = node.getBoundingClientRect()
    const at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
    return !!at && (at === node || node.contains(at))
  })
  expect(hit, 'element is not covered or clipped').toBe(true)
}

async function typeNewExercise(page: Page, target: 'today' | 'template') {
  const add = page.getByRole('dialog', { name: 'Add exercise' })
  const search = add.getByLabel('Search or type a new exercise', { exact: true })
  await search.fill('Cable Fly')
  await page.screenshot({ path: `test-results/keyboard/${target}.png` })
  await fullyVisible(search)
  await fullyVisible(add.getByRole('button', { name: target === 'today' ? 'Add to today' : 'Add to template' }))
  // A partial match keeps the new exercise in reach too.
  await search.fill('Bench')
  await fullyVisible(add.getByRole('button', { name: target === 'today' ? 'Add to today' : 'Add to template' }))
}

test('Add exercise in the log: new exercise and its button fit above the keyboard', async ({ page }) => {
  await page.goto('/workout')
  await page.locator('#template').selectOption({ label: 'Upper Body Strength' })
  await page.setViewportSize(ABOVE_KEYBOARD)
  await page.getByRole('button', { name: 'Add exercise' }).tap()
  await typeNewExercise(page, 'today')
})

test('Add exercise in the template editor: same', async ({ page }) => {
  await page.goto('/workouts/new')
  await page.setViewportSize(ABOVE_KEYBOARD)
  await page.getByRole('button', { name: 'Add exercise' }).tap()
  await typeNewExercise(page, 'template')
})
