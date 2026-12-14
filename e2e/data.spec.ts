import { expect, test } from '@playwright/test'

// M1: the app opens its database on launch and seeds the starter data (R9)
// in a real WebKit browser, not only in the fake IndexedDB used by Vitest.
test('seeds the starter templates on first open, without errors', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))

  await page.goto('/')
  const counts = await page.evaluate(async () => {
    for (let i = 0; i < 50; i++) {
      const result = await new Promise<{ templates: number; exercises: number } | null>((resolve) => {
        const req = indexedDB.open('yafa')
        req.onsuccess = () => {
          const idb = req.result
          if (!idb.objectStoreNames.contains('templates')) return (idb.close(), resolve(null))
          const tx = idb.transaction(['templates', 'exercises'])
          const t = tx.objectStore('templates').count()
          const e = tx.objectStore('exercises').count()
          tx.oncomplete = () => (idb.close(), resolve({ templates: t.result, exercises: e.result }))
        }
        req.onerror = () => resolve(null)
      })
      if (result && result.templates > 0) return result
      await new Promise((r) => setTimeout(r, 100))
    }
    return null
  })

  expect(counts).toEqual({ templates: 2, exercises: 19 })
  expect(errors).toEqual([])
})

test('registers the service worker that keeps the Home Screen app up to date', async ({ page }) => {
  await page.goto('/')
  const scope = await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready
    return reg.scope
  })
  expect(scope).toMatch(/\/$/)
})
