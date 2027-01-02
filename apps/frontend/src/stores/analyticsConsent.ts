import { defineStore } from 'pinia'
import { computed } from 'vue'

import { createStoredSetting } from '../utils/storedSetting.ts'

/** Whether the user allows sending logs to Google Analytics. Nothing is sent until they do. */
export const useAnalyticsConsentStore = defineStore('analyticsConsent', () => {
  const stored = createStoredSetting('analytics-consent', ['granted', 'denied'])

  /** Whether the app uses Google Analytics at all. If not, there is nothing to ask. */
  const isRequired = Boolean(import.meta.env.VITE_GA_MEASUREMENT_ID)
  const isGranted = computed(() => stored.value.value === 'granted')
  /** Whether the user has yet to choose. */
  const isPending = computed(() => isRequired && stored.value.value === undefined)

  const grant = () => stored.set('granted')
  const deny = () => stored.set('denied')

  return { isRequired, isGranted, isPending, grant, deny }
})
