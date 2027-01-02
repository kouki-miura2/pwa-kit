import type { Router } from 'vue-router'

import { initAnalytics, toPageLocation, trackEvent, updatePageLocation } from './analytics.ts'
import type { AnalyticsParams } from './analytics.ts'
import { beginOffline, endOffline, saveOfflineLog, sendOfflineLogs } from './offlineLog.ts'
import { getVersion } from './version.ts'

/**
 * The events the app can log and their parameters (`undefined` if none). Add your own here.
 * Never include personal data, which Google Analytics prohibits.
 */
export interface LogEvents {
  app_start: { display_mode: 'standalone' | 'browser' }
  pwa_install: undefined
  pwa_update: undefined
  // Replace the line below with your own events
  mode_start: { mode: string }
}

let isLogging = false

const getOfflineParams = () => ({
  // Saved with the log because both may be different when it is sent
  page_location: toPageLocation(location.href),
  app_version: getVersion(),
})

/** Sends a log, or saves it to send later if the device is offline. */
const log = async (name: string, params: AnalyticsParams = {}) => {
  if (!isLogging) {
    return
  }
  if (navigator.onLine) {
    trackEvent(name, params)
    return
  }
  try {
    await saveOfflineLog(name, { ...getOfflineParams(), ...params, is_offline: true })
  } catch (error) {
    console.error(error)
  }
}

/** Logs an event, such as an action by the user. Screens are logged automatically. */
export const logEvent = <Name extends keyof LogEvents>(
  name: Name,
  ...[params]: LogEvents[Name] extends undefined ? [] : [params: LogEvents[Name]]
) => {
  void log(name, params)
}

const handleOffline = async () => {
  const now = new Date().toISOString()
  try {
    if (await beginOffline(now)) {
      await saveOfflineLog('offline_start', { ...getOfflineParams(), is_offline: true }, now)
    }
  } catch (error) {
    console.error(error)
  }
}

const handleOnline = async () => {
  const now = new Date()
  try {
    const since = await endOffline(now.toISOString())
    if (since) {
      const offlineSeconds = Math.round((now.getTime() - Date.parse(since)) / 1000)
      await saveOfflineLog(
        'offline_end',
        { ...getOfflineParams(), offline_seconds: offlineSeconds },
        now.toISOString(),
      )
    }
    await sendOfflineLogs()
  } catch (error) {
    console.error(error)
  }
}

/**
 * Starts logging and logs every screen the router shows. Call it before installing the router.
 * Without a measurement ID, nothing is logged.
 */
export const startLogging = (router: Router, measurementId: string | undefined) => {
  if (!measurementId) {
    return
  }
  isLogging = true
  initAnalytics(measurementId, {
    app_version: getVersion(),
    // Shows the events in DebugView during development
    ...(import.meta.env.DEV && { debug_mode: true }),
  })

  window.addEventListener('offline', handleOffline)
  window.addEventListener('online', handleOnline)
  // The connection may have changed while the app was closed
  void (navigator.onLine ? handleOnline() : handleOffline())

  router.afterEach((to, from, failure) => {
    // `matched` is empty before the first navigation
    const isNewScreen = from.matched.length === 0 || to.path !== from.path
    if (!failure && isNewScreen) {
      updatePageLocation()
      void log('page_view')
    }
  })
}
