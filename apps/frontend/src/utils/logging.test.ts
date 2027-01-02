import { IDBFactory } from 'fake-indexeddb'
import { afterEach, beforeEach, expect, test, vi } from 'vite-plus/test'
import { createMemoryHistory, createRouter } from 'vue-router'

const trackEvent = vi.fn()
const initAnalytics = vi.fn()
const stopAnalytics = vi.fn()

let browserWindow: EventTarget
let connection: { onLine: boolean }
let analyticsReady: Promise<void>

const setOnline = (onLine: boolean) => {
  connection.onLine = onLine
  browserWindow.dispatchEvent(new Event(onLine ? 'online' : 'offline'))
}

beforeEach(() => {
  vi.resetModules()
  trackEvent.mockClear()
  initAnalytics.mockClear()
  stopAnalytics.mockClear()
  browserWindow = new EventTarget()
  connection = { onLine: true }
  analyticsReady = Promise.resolve()
  vi.stubGlobal('indexedDB', new IDBFactory())
  vi.stubGlobal('window', browserWindow)
  vi.stubGlobal('navigator', connection)
  vi.stubGlobal('location', { href: 'https://example.com/settings?token=secret' })
  vi.doMock('./analytics.ts', async (importOriginal) => ({
    ...(await importOriginal<object>()),
    initAnalytics,
    stopAnalytics,
    trackEvent,
    whenAnalyticsReady: analyticsReady,
  }))
})

afterEach(() => {
  vi.doUnmock('./analytics.ts')
  vi.unstubAllGlobals()
})

const createTestRouter = () => {
  const component = { render: () => null }
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component },
      { path: '/settings', component },
      { path: '/blocked', component, beforeEnter: () => false },
    ],
  })
}

/** Starts logging like a newly opened tab. */
const openApp = async (measurementId = 'G-TEST') => {
  vi.resetModules()
  const { logEvent, startLogging, stopLogging } = await import('./logging.ts')
  const router = createTestRouter()
  startLogging(router, measurementId)
  return { logEvent, router, startLogging, stopLogging }
}

const getSavedNames = async () => {
  const { database } = await import('../database.ts')
  const logs = await database.getAll('offlineLogs')
  return logs.map((log) => log.name)
}

const getSentNames = () => trackEvent.mock.calls.map(([name]) => name)

test('does nothing without a measurement ID', async () => {
  connection.onLine = false
  const { logEvent, router } = await openApp('')
  await router.push('/')
  logEvent('pwa_install')

  expect(initAnalytics).not.toHaveBeenCalled()
  await expect(getSavedNames()).resolves.toEqual([])
})

test('logs each screen once, but not query changes or blocked navigations', async () => {
  const { router } = await openApp()
  await router.push('/')
  await router.push('/settings')
  await router.push('/settings?tab=1')
  await router.push('/blocked')

  expect(getSentNames()).toEqual(['page_view', 'page_view'])
})

test('sends events immediately while online', async () => {
  const { logEvent } = await openApp()
  logEvent('mode_start', { mode: 'A' })
  expect(trackEvent).toHaveBeenCalledExactlyOnceWith('mode_start', { mode: 'A' })
})

test('saves logs while offline and sends them in order once back online', async () => {
  const { logEvent } = await openApp()
  setOnline(false)
  await vi.waitFor(async () => expect(await getSavedNames()).toEqual(['offline_start']))
  logEvent('mode_start', { mode: 'A' })
  await vi.waitFor(async () => expect(await getSavedNames()).toHaveLength(2))
  expect(trackEvent).not.toHaveBeenCalled()

  setOnline(true)
  await vi.waitFor(() => expect(trackEvent).toHaveBeenCalledTimes(3))
  expect(getSentNames()).toEqual(['offline_start', 'mode_start', 'offline_end'])
  expect(trackEvent.mock.calls[1]?.[1]).toEqual({
    mode: 'A',
    page_location: 'https://example.com/settings',
    app_version: expect.any(String),
    is_offline: true,
    occurred_at: expect.stringMatching(/^\d{4}-\d\d-\d\dT.*Z$/),
  })
  expect(trackEvent.mock.calls[2]?.[1]).toMatchObject({ offline_seconds: expect.any(Number) })
  await expect(getSavedNames()).resolves.toEqual([])
})

test('sends logs saved before the app was closed, as one offline period', async () => {
  connection.onLine = false
  await openApp()
  await vi.waitFor(async () => expect(await getSavedNames()).toEqual(['offline_start']))
  browserWindow = new EventTarget()
  vi.stubGlobal('window', browserWindow)
  const { logEvent } = await openApp()
  logEvent('pwa_update')
  await vi.waitFor(async () =>
    expect(await getSavedNames()).toEqual(expect.arrayContaining(['offline_start', 'pwa_update'])),
  )

  connection.onLine = true
  await openApp()
  await vi.waitFor(() =>
    expect(getSentNames()).toEqual(['offline_start', 'pwa_update', 'offline_end']),
  )
})

test('does not send logs twice when several tabs come back online', async () => {
  await openApp()
  const { logEvent } = await openApp()
  setOnline(false)
  logEvent('mode_start', { mode: 'A' })
  await vi.waitFor(async () => expect(await getSavedNames()).toHaveLength(2))

  setOnline(true)
  await vi.waitFor(() => expect(trackEvent).toHaveBeenCalledTimes(3))
  await vi.waitFor(async () => expect(await getSavedNames()).toEqual([]))
  expect(getSentNames().toSorted()).toEqual(['mode_start', 'offline_end', 'offline_start'])
})

test('keeps the saved logs until Google Analytics has loaded', async () => {
  let finishLoading!: () => void
  analyticsReady = new Promise((resolve) => {
    finishLoading = resolve
  })
  await openApp()
  setOnline(false)
  await vi.waitFor(async () => expect(await getSavedNames()).toEqual(['offline_start']))
  setOnline(true)
  await vi.waitFor(async () =>
    expect(await getSavedNames()).toEqual(['offline_start', 'offline_end']),
  )
  expect(trackEvent).not.toHaveBeenCalled()

  finishLoading()
  await vi.waitFor(() => expect(trackEvent).toHaveBeenCalledTimes(2))
})

test('deletes the oldest logs beyond the limit', async () => {
  const { MAX_OFFLINE_LOGS, saveOfflineLog } = await import('./offlineLog.ts')
  const { database } = await import('../database.ts')
  await database.transaction('offlineLogs', 'readwrite', async (store) => {
    for (let index = 0; index < MAX_OFFLINE_LOGS; index++) {
      store.add({ name: `old_${index}`, params: {}, occurredAt: '' })
    }
  })
  await saveOfflineLog('newest', {})

  const names = await getSavedNames()
  expect(names).toHaveLength(MAX_OFFLINE_LOGS)
  expect(names[0]).toBe('old_1')
  expect(names.at(-1)).toBe('newest')
})

test('logs the current screen when started after it was shown', async () => {
  const { router, startLogging } = await openApp('')
  await router.push('/')
  startLogging(router, 'G-TEST')
  expect(getSentNames()).toEqual(['page_view'])
})

test('stops logging, deletes unsent logs, and can start again', async () => {
  const { logEvent, router, startLogging, stopLogging } = await openApp()
  await router.push('/')
  setOnline(false)
  await vi.waitFor(async () => expect(await getSavedNames()).toEqual(['offline_start']))
  await stopLogging()
  expect(stopAnalytics).toHaveBeenCalledOnce()
  await expect(getSavedNames()).resolves.toEqual([])

  trackEvent.mockClear()
  logEvent('pwa_install')
  setOnline(true)
  logEvent('pwa_install')
  await router.push('/settings')
  expect(trackEvent).not.toHaveBeenCalled()
  await expect(getSavedNames()).resolves.toEqual([])

  startLogging(router, 'G-TEST')
  await router.push('/')
  expect(getSentNames()).toEqual(['page_view', 'page_view'])
})
