import { createPinia } from 'pinia'
import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { routes } from 'vue-router/auto-routes'
import { createVuetify } from 'vuetify'

import App from './App.vue'
import { loadInitialData } from './initialData.ts'
import { startLogging } from './utils/logging.ts'

import '@mdi/font/css/materialdesignicons.css'
import './style.css'
import 'vuetify/styles'

/** Creates the app and resolves once its initial data and first page are ready to be shown. */
export const createReadyApp = async () => {
  const app = createApp(App).use(createPinia()).use(createVuetify())

  await loadInitialData()

  // Installing the router starts the first navigation, so do it after the data is available
  const router = createRouter({ history: createWebHistory(), routes })
  startLogging(router, import.meta.env.VITE_GA_MEASUREMENT_ID)
  app.use(router)
  await router.isReady()

  return app
}
