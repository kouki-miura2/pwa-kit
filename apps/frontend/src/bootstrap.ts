import { createPinia } from 'pinia'
import { createApp, watch } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import type { Router } from 'vue-router'
import { routes } from 'vue-router/auto-routes'
import { createVuetify } from 'vuetify'
import { en, ja } from 'vuetify/locale'

import App from './App.vue'
import { loadInitialData } from './initialData.ts'
import { useAnalyticsConsentStore } from './stores/analyticsConsent.ts'
import { useInstallStore } from './stores/install.ts'
import { useThemeStore } from './stores/theme.ts'
import { handleUncaughtErrors } from './utils/errorHandling.ts'
import { logEvent, startLogging, stopLogging } from './utils/logging.ts'

import '@mdi/font/css/materialdesignicons.css'
import './style.css'
import 'vuetify/styles'

/** Logs only while the user allows it, starting or stopping when they change their choice. */
const logWithConsent = (router: Router) => {
  const consent = useAnalyticsConsentStore()
  const install = useInstallStore()
  let isStartLogged = false

  watch(
    () => consent.isGranted,
    (isGranted) => {
      if (!isGranted) {
        void stopLogging()
        return
      }
      startLogging(router, import.meta.env.VITE_GA_MEASUREMENT_ID)
      if (!isStartLogged) {
        isStartLogged = true
        logEvent('app_start', { display_mode: install.isInstalled ? 'standalone' : 'browser' })
      }
    },
    { immediate: true, flush: 'sync' },
  )
}

/** Creates the app and resolves once its initial data and first page are ready to be shown. */
export const createReadyApp = async () => {
  const app = createApp(App).use(createPinia())
  app.use(
    createVuetify({
      locale: { locale: 'ja', fallback: 'en', messages: { ja, en } },
      // App.vue applies later changes
      theme: { defaultTheme: useThemeStore().setting },
    }),
  )

  await loadInitialData()

  // Installing the router starts the first navigation, so do it after the data is available
  const router = createRouter({ history: createWebHistory(), routes })
  handleUncaughtErrors(app, router)
  logWithConsent(router)
  app.use(router)
  await router.isReady()

  return app
}
