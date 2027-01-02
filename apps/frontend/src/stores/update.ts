import { defineStore } from 'pinia'
import { ref, shallowRef } from 'vue'

import { logEvent } from '../utils/logging.ts'

const CHECK_INTERVAL_MS = 60 * 60 * 1000

/** Resolves once the worker has finished installing, and rejects if the installation fails. */
const waitUntilInstalled = (worker: ServiceWorker) =>
  new Promise<void>((resolve, reject) => {
    const settle = () => {
      if (worker.state === 'redundant') {
        reject(new Error('Failed to install the new version'))
      } else if (worker.state !== 'installing') {
        resolve()
      }
    }
    worker.addEventListener('statechange', settle)
    settle()
  })

/**
 * Detects new versions of the app. The service worker downloads a new version in the background,
 * and the version stays unused until the user chooses to update, so that no input is lost.
 */
export const useUpdateStore = defineStore('update', () => {
  const registration = shallowRef<ServiceWorkerRegistration>()
  const isUpdateAvailable = ref(false)
  /** Whether to show the update message. Unlike `isUpdateAvailable`, the user can dismiss it. */
  const isPromptVisible = ref(false)

  const notifyUpdate = () => {
    isUpdateAvailable.value = true
    isPromptVisible.value = true
  }

  /**
   * Checks for a new version, waits for it to download, and returns whether one is available.
   * Rejects if the check fails, such as when offline.
   */
  const check = async () => {
    const current = registration.value
    if (!current) {
      throw new Error('The service worker is not registered')
    }
    await current.update()
    if (current.installing) {
      await waitUntilInstalled(current.installing)
    }
    if (current.active && current.waiting) {
      isUpdateAvailable.value = true
    }
    return isUpdateAvailable.value
  }

  const checkInBackground = async () => {
    try {
      await check()
    } catch {
      // Usually offline. The next check tries again.
    }
  }

  /** Registers the service worker and starts checking for updates. Call it once at startup. */
  const start = async () => {
    if (!('serviceWorker' in navigator)) {
      return
    }
    try {
      const registered = await navigator.serviceWorker.register('/sw.js')
      registration.value = registered

      const notifyWhenInstalled = async () => {
        // Without an active worker, this is the first installation rather than an update
        if (!registered.active) {
          return
        }
        try {
          if (registered.installing) {
            await waitUntilInstalled(registered.installing)
          }
          if (registered.waiting) {
            notifyUpdate()
          }
        } catch (error) {
          // The next check tries again
          console.error(error)
        }
      }
      registered.addEventListener('updatefound', notifyWhenInstalled)
      void notifyWhenInstalled()
    } catch (error) {
      console.error(error)
      return
    }

    // Another tab switched to the new version, so this tab needs a reload too
    navigator.serviceWorker.addEventListener('controllerchange', notifyUpdate)

    // Installed apps often return from the background without loading the page again
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        void checkInBackground()
      }
    })
    setInterval(checkInBackground, CHECK_INTERVAL_MS)
  }

  /** Hides the update message until the next new version or the next page load. */
  const dismiss = () => {
    isPromptVisible.value = false
  }

  /** Switches to the new version and reloads the app. */
  const update = () => {
    logEvent('pwa_update')
    const waiting = registration.value?.waiting
    if (!waiting) {
      // Another tab has already switched to the new version
      location.reload()
      return
    }
    waiting.addEventListener('statechange', () => {
      if (waiting.state === 'activated') {
        location.reload()
      }
    })
    // Handled by the service worker that Workbox generates
    waiting.postMessage({ type: 'SKIP_WAITING' })
  }

  return { registration, isUpdateAvailable, isPromptVisible, start, check, dismiss, update }
})
