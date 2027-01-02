import { afterEach, beforeEach, expect, test, vi } from 'vite-plus/test'

let browserWindow: EventTarget & { dataLayer?: Array<ArrayLike<unknown>> }
let scripts: Array<EventTarget & { src?: string }>

beforeEach(() => {
  vi.resetModules()
  scripts = []
  browserWindow = new EventTarget()
  vi.stubGlobal('window', browserWindow)
  vi.stubGlobal('location', { href: 'https://example.com/items?token=secret#top' })
  vi.stubGlobal('document', {
    createElement: () => Object.assign(new EventTarget(), { remove: () => {} }),
    head: { append: (script: EventTarget) => scripts.push(script) },
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

// Import it for each test because the module remembers whether it has been started
const loadAnalytics = () => import('./analytics.ts')
const getCommands = () => (browserWindow.dataLayer ?? []).map((command) => Array.from(command))

test('does nothing without a measurement ID', async () => {
  const analytics = await loadAnalytics()
  analytics.initAnalytics('')
  analytics.updatePageLocation()
  analytics.trackEvent('sample')

  expect(scripts).toEqual([])
  expect(browserWindow.dataLayer).toBeUndefined()
})

test('loads gtag.js and sends events', async () => {
  const analytics = await loadAnalytics()
  analytics.initAnalytics('G-TEST', { app_version: '1.0.0' })
  analytics.updatePageLocation()
  analytics.trackEvent('sample', { value: 1 })

  expect(scripts.map((script) => script.src)).toEqual([
    'https://www.googletagmanager.com/gtag/js?id=G-TEST',
  ])
  const location = { page_location: 'https://example.com/items' }
  expect(getCommands()).toEqual([
    ['js', expect.any(Date)],
    ['set', location],
    ['config', 'G-TEST', { app_version: '1.0.0', send_page_view: false }],
    ['set', location],
    ['event', 'sample', { value: 1 }],
  ])
  // gtag.js ignores arrays
  expect(browserWindow.dataLayer?.some((command) => Array.isArray(command))).toBe(false)
})

test('loads gtag.js again when back online after a failure', async () => {
  const analytics = await loadAnalytics()
  analytics.initAnalytics('G-TEST')
  browserWindow.dispatchEvent(new Event('online'))
  expect(scripts).toHaveLength(1)

  scripts[0]?.dispatchEvent(new Event('error'))
  browserWindow.dispatchEvent(new Event('online'))
  browserWindow.dispatchEvent(new Event('online'))
  expect(scripts).toHaveLength(2)
})

test.each([
  ['https://example.com/a?token=secret&id=1#hash', 'https://example.com/a'],
  [
    'https://example.com/?utm_source=x&token=secret&utm_medium=y&gclid=z',
    'https://example.com/?utm_source=x&utm_medium=y&gclid=z',
  ],
])('toPageLocation(%j) returns %j', async (href, expected) => {
  const { toPageLocation } = await loadAnalytics()
  expect(toPageLocation(href)).toBe(expected)
})

test('stops sending, deletes only its own cookies, and can start again', async () => {
  const deleted: Array<string> = []
  vi.stubGlobal('location', { href: 'https://app.example.com/', hostname: 'app.example.com' })
  Object.defineProperty(document, 'cookie', {
    get: () => '_ga=1; _ga_TEST=2; _gallery=3; session=4',
    set: (cookie: string) => deleted.push(cookie),
  })
  const analytics = await loadAnalytics()
  analytics.initAnalytics('G-TEST')
  analytics.stopAnalytics()
  const commandCount = getCommands().length
  analytics.trackEvent('sample')

  expect(getCommands()).toHaveLength(commandCount)
  expect(browserWindow).toHaveProperty('ga-disable-G-TEST', true)
  expect(new Set(deleted.map((cookie) => cookie.split('=')[0]))).toEqual(
    new Set(['_ga', '_ga_TEST']),
  )
  expect(deleted).toContain('_ga=; max-age=0; path=/; domain=example.com')

  analytics.initAnalytics('G-TEST')
  analytics.trackEvent('sample')
  expect(browserWindow).toHaveProperty('ga-disable-G-TEST', false)
  expect(getCommands().at(-1)).toEqual(['event', 'sample', {}])
  expect(getCommands().filter(([name]) => name === 'config')).toHaveLength(1)
  expect(scripts).toHaveLength(1)
})

test('does not load gtag.js when back online after it was stopped', async () => {
  Object.defineProperty(document, 'cookie', { value: '', writable: true })
  vi.stubGlobal('location', { href: 'https://example.com/', hostname: 'example.com' })
  const analytics = await loadAnalytics()
  analytics.initAnalytics('G-TEST')
  scripts[0]?.dispatchEvent(new Event('error'))
  analytics.stopAnalytics()
  browserWindow.dispatchEvent(new Event('online'))
  expect(scripts).toHaveLength(1)
})
