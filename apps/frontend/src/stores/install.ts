import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'

import { takeCapturedInstallPrompt } from '../utils/installPrompt.ts'
import type { BeforeInstallPromptEvent } from '../utils/installPrompt.ts'
import { logEvent } from '../utils/logging.ts'
import { isIosDevice } from '../utils/platform.ts'

export const useInstallStore = defineStore('install', () => {
  /** Whether the app is running as an installed app or was installed while this page was open. */
  const isInstalled = ref(
    window.matchMedia('(display-mode: standalone)').matches ||
      // Older iOS versions
      (navigator as { standalone?: boolean }).standalone === true,
  )
  const isIos = isIosDevice(navigator)

  const promptEvent = shallowRef<BeforeInstallPromptEvent | undefined>(takeCapturedInstallPrompt())
  /** Whether `install` can open the browser's install dialog. */
  const canPrompt = computed(() => promptEvent.value !== undefined)

  window.addEventListener('beforeinstallprompt', (event) => {
    // Hide the browser's own install banner
    event.preventDefault()
    promptEvent.value = event as BeforeInstallPromptEvent
  })
  window.addEventListener('appinstalled', () => {
    logEvent('pwa_install')
    isInstalled.value = true
    promptEvent.value = undefined
  })

  /** Opens the browser's install dialog. Call it directly from a user action such as a click. */
  const install = async () => {
    const event = promptEvent.value
    if (!event) {
      return
    }
    // Each event can open the dialog only once
    promptEvent.value = undefined
    await event.prompt()
    const { outcome } = await event.userChoice
    if (outcome === 'accepted') {
      isInstalled.value = true
    }
  }

  return { isInstalled, isIos, promptEvent, canPrompt, install }
})
