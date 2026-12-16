import { useEffect } from 'react'

/**
 * Keeps the screen awake while `active` (R12, E2: a countdown running), with the
 * Screen Wake Lock API (iOS 16.4 or later in a Home Screen app). Released when
 * it stops, reaches zero or the panel closes. The browser drops the lock when
 * the app is hidden, so it asks again when the app comes back.
 */
export function useWakeLock(active: boolean): void {
  useEffect(() => {
    const api = (navigator as Navigator & { wakeLock?: WakeLock }).wakeLock
    if (!active || !api) return
    let lock: WakeLockSentinel | null = null
    let live = true
    const request = async () => {
      try {
        const l = await api.request('screen')
        if (live) lock = l
        else void l.release()
      } catch {
        // Not allowed (low battery, not visible): the countdown still runs.
      }
    }
    const onVisible = () => {
      if (document.visibilityState === 'visible' && (!lock || lock.released)) void request()
    }
    void request()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      live = false
      document.removeEventListener('visibilitychange', onVisible)
      void lock?.release()
    }
  }, [active])
}
