// A thin wrapper around Google Analytics (gtag.js). To log from the app, use logging.ts instead.

export type AnalyticsParams = Record<string, string | number | boolean>

declare global {
  interface Window {
    dataLayer?: Array<unknown>
    /** Stops Google Analytics for the measurement ID in the name. */
    [key: `ga-disable-${string}`]: boolean | undefined
  }
}

let isEnabled = false
/** Set once Google Analytics has been configured, which happens only once per page load. */
let configuredId: string | undefined
let isScriptRequested = false

let resolveReady: () => void
/** Resolves once gtag.js has loaded. Never resolves if it cannot, such as when it is blocked. */
export const whenAnalyticsReady = new Promise<void>((resolve) => {
  resolveReady = resolve
})

/** Queues a command for gtag.js, which also handles commands queued before it has loaded. */
const gtag = function gtag(..._args: Array<unknown>) {
  // gtag.js ignores arrays, so this has to be the `arguments` object
  // oxlint-disable-next-line prefer-rest-params
  window.dataLayer?.push(arguments)
}

const loadScript = (measurementId: string) => {
  // It may have been stopped, or started again, while waiting to be back online
  if (!isEnabled || isScriptRequested) {
    return
  }
  isScriptRequested = true
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
  script.addEventListener('load', () => resolveReady())
  script.addEventListener('error', () => {
    script.remove()
    isScriptRequested = false
    // The app can start offline. Queued commands are sent once the script has loaded.
    window.addEventListener('online', () => loadScript(measurementId), { once: true })
  })
  document.head.append(script)
}

/**
 * Removes the hash and the query from a URL because they may contain private data such as tokens.
 * Keeps the campaign parameters that Google Analytics uses to find where users came from.
 */
export const toPageLocation = (href: string) => {
  const url = new URL(href)
  url.hash = ''
  const campaignParams = [...url.searchParams].filter(
    ([key]) => key.startsWith('utm_') || key === 'gclid',
  )
  url.search = new URLSearchParams(campaignParams).toString()
  return url.href
}

/** Sets the current URL as the page of all following events. Call it when the screen changes. */
export const updatePageLocation = () => {
  gtag('set', { page_location: toPageLocation(location.href) })
}

/**
 * Starts Google Analytics. Without a measurement ID, nothing is loaded or sent.
 * `params` are sent with every event. Can be called again after `stopAnalytics`.
 */
export const initAnalytics = (measurementId: string | undefined, params: AnalyticsParams = {}) => {
  if (!measurementId || isEnabled) {
    return
  }
  isEnabled = true
  window[`ga-disable-${measurementId}`] = false
  window.dataLayer = window.dataLayer ?? []
  if (!configuredId) {
    configuredId = measurementId
    gtag('js', new Date())
    updatePageLocation()
    // Page views are sent by logging.ts instead
    gtag('config', measurementId, { ...params, send_page_view: false })
  }
  loadScript(measurementId)
}

/** Deletes the cookies that identify the user, which may belong to any parent domain. */
const deleteCookies = () => {
  const names = document.cookie
    .split('; ')
    .map((cookie) => cookie.split('=')[0]!)
    .filter((name) => name === '_ga' || name.startsWith('_ga_'))
  const labels = location.hostname.split('.')
  const domains = labels.map((_, index) => `; domain=${labels.slice(index).join('.')}`)
  for (const name of names) {
    for (const domain of ['', ...domains]) {
      document.cookie = `${name}=; max-age=0; path=/${domain}`
    }
  }
}

/** Stops Google Analytics, such as when the user withdraws their consent. */
export const stopAnalytics = () => {
  if (!isEnabled || !configuredId) {
    return
  }
  isEnabled = false
  // The library stays loaded until the page is reloaded, so tell it not to send anything
  window[`ga-disable-${configuredId}`] = true
  deleteCookies()
}

export const trackEvent = (name: string, params: AnalyticsParams = {}) => {
  if (isEnabled) {
    gtag('event', name, params)
  }
}
