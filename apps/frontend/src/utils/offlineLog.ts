import { database } from '../database.ts'
import { trackEvent, whenAnalyticsReady } from './analytics.ts'
import type { AnalyticsParams } from './analytics.ts'
import { toPromise } from './indexedDb.ts'

export interface OfflineLog {
  name: string
  params: AnalyticsParams
  /** When the event occurred, as an ISO 8601 string. */
  occurredAt: string
}

/** The oldest logs are deleted beyond this number. */
export const MAX_OFFLINE_LOGS = 1000

const SINCE_KEY = 'since'

/** Saves a log to send it once online. */
export const saveOfflineLog = async (
  name: string,
  params: AnalyticsParams,
  occurredAt = new Date().toISOString(),
) => {
  const log: OfflineLog = { name, params, occurredAt }
  await database.transaction('offlineLogs', 'readwrite', async (store) => {
    await toPromise(store.add(log))
    const keys = await toPromise(store.getAllKeys())
    await Promise.all(
      keys
        .slice(0, Math.max(0, keys.length - MAX_OFFLINE_LOGS))
        .map((key) => toPromise(store.delete(key))),
    )
  })
}

/** Sends the saved logs, oldest first, once Google Analytics has loaded. */
export const sendOfflineLogs = async () => {
  await whenAnalyticsReady
  if (!navigator.onLine) {
    return
  }
  // Read and delete them in one transaction, so that several tabs never send the same log
  const logs = await database.transaction('offlineLogs', 'readwrite', async (store) => {
    const saved = await toPromise<Array<OfflineLog>>(store.getAll())
    await toPromise(store.clear())
    return saved
  })
  for (const { name, params, occurredAt } of logs.toSorted((a, b) =>
    a.occurredAt.localeCompare(b.occurredAt),
  )) {
    // Google Analytics records the time it receives an event, so send the original time as well
    trackEvent(name, { ...params, occurred_at: occurredAt })
  }
}

/** Deletes everything saved for logging. */
export const clearOfflineLogs = async () => {
  await database.clear('offlineLogs')
  await database.clear('offlineSince')
}

/** Records when the device went offline. Returns false if it was already recorded. */
export const beginOffline = (since: string) =>
  database.transaction('offlineSince', 'readwrite', async (store) => {
    if ((await toPromise(store.count(SINCE_KEY))) > 0) {
      return false
    }
    await toPromise(store.add(since, SINCE_KEY))
    return true
  })

/**
 * Forgets and returns when the device went offline, or undefined if it was not offline at `now`.
 */
export const endOffline = (now: string) =>
  database.transaction('offlineSince', 'readwrite', async (store) => {
    const since = await toPromise<string | undefined>(store.get(SINCE_KEY))
    // Another tab may have already recorded the next offline period
    if (!since || since >= now) {
      return undefined
    }
    await toPromise(store.delete(SINCE_KEY))
    return since
  })
