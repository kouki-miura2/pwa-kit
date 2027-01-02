import type { App } from 'vue'
import type { Router } from 'vue-router'

import { useErrorStore } from '../stores/error.ts'

/** Shows a message for every error that the app does not handle itself. Call it after Pinia is set up. */
export const handleUncaughtErrors = (app: Pick<App, 'config'>, router: Pick<Router, 'onError'>) => {
  const errors = useErrorStore()

  app.config.errorHandler = (error) => errors.report(error)
  // Links ignore failed navigations, so they are not reported as unhandled rejections
  router.onError((error) => errors.report(error))

  window.addEventListener('unhandledrejection', ({ reason }) => {
    // Canceling a request on purpose is not a problem
    if (!(reason instanceof DOMException && reason.name === 'AbortError')) {
      errors.report(reason)
    }
  })
  window.addEventListener('error', ({ error }) => {
    // Empty for browser notices, such as ResizeObserver loops, and for scripts of other sites
    if (error) {
      errors.report(error)
    }
  })
  // The files of a screen are missing, such as when this tab runs a version that was replaced
  window.addEventListener('vite:preloadError', ({ payload }) => errors.reportFatal(payload))
}
