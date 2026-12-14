import { requestPersistentStorage } from './persist'
import { db } from './repo'

/** Opens the database (seeding it on first launch) and asks to keep the data. */
export async function initData(): Promise<void> {
  await db.open()
  await requestPersistentStorage()
}
