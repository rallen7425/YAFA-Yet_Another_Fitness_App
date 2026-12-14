// Asks the browser to keep YAFA's data instead of clearing it under storage
// pressure or after a week without a visit (spec F2, R26). Safari grants this
// most reliably once the app is on the Home Screen. Safe to call on every launch.

export type PersistResult = 'persisted' | 'denied' | 'unsupported'

export async function requestPersistentStorage(
  storage: Pick<StorageManager, 'persist' | 'persisted'> | undefined = globalThis.navigator?.storage,
): Promise<PersistResult> {
  if (!storage?.persist || !storage.persisted) return 'unsupported'
  try {
    if (await storage.persisted()) return 'persisted'
    return (await storage.persist()) ? 'persisted' : 'denied'
  } catch {
    return 'denied'
  }
}
