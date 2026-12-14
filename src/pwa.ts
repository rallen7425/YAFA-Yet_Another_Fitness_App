import { registerSW } from 'virtual:pwa-register'

/**
 * Keeps the Home Screen app on the latest deploy. A new version is fetched in
 * the background; once it is ready the app reloads itself (registerType
 * autoUpdate), so a deploy shows on the next open instead of a later one.
 * iPhone resumes a Home Screen app without reloading it, so check again each
 * time the app comes back to the front. Saved data is never lost by a reload (R17).
 */
export function keepAppUpdated(): void {
  registerSW({
    immediate: true,
    onRegisteredSW(_url, registration) {
      if (!registration) return
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') void registration.update()
      })
    },
  })
}
