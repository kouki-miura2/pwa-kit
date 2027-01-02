// A thin wrapper around Google Analytics (gtag.js). To log from the app, use logging.ts instead.

export type AnalyticsParams = Record<string, string | number | boolean>

declare global {
  interface Window {
    dataLayer?: Array<unknown>
  }
}

let isEnabled = false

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
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
  script.addEventListener('load', () => resolveReady())
  script.addEventListener('error', () => {
    script.remove()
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
 * `params` are sent with every event.
 */
export const initAnalytics = (measurementId: string | undefined, params: AnalyticsParams = {}) => {
  if (!measurementId || isEnabled) {
    return
  }
  isEnabled = true
  window.dataLayer = window.dataLayer ?? []
  gtag('js', new Date())
  updatePageLocation()
  // Page views are sent by logging.ts instead
  gtag('config', measurementId, { ...params, send_page_view: false })
  loadScript(measurementId)
}

export const trackEvent = (name: string, params: AnalyticsParams = {}) => {
  if (isEnabled) {
    gtag('event', name, params)
  }
}
