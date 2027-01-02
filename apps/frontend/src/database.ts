import { defineDatabase } from './utils/indexedDb.ts'
import type { OfflineLog } from './utils/offlineLog.ts'

interface Stores {
  /** Logs recorded while offline, waiting to be sent. */
  offlineLogs: OfflineLog
  /** When the device went offline, as an ISO 8601 string. Empty while online. */
  offlineSince: string
  // Add your own stores here
}

export const database = defineDatabase<Stores>({
  name: 'pwa-kit',
  version: 1,
  // To change the stores later, increase `version` and add another `if (oldVersion < ...)`
  upgrade: (db, oldVersion) => {
    if (oldVersion < 1) {
      db.createObjectStore('offlineLogs', { autoIncrement: true })
      db.createObjectStore('offlineSince')
    }
  },
})
