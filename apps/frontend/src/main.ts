import { createPinia } from 'pinia'
import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { routes } from 'vue-router/auto-routes'
import { createVuetify } from 'vuetify'

import App from './App.vue'

import '@mdi/font/css/materialdesignicons.css'
import './style.css'
import 'vuetify/styles'

createApp(App)
  .use(createRouter({ history: createWebHistory(), routes }))
  .use(createPinia())
  .use(createVuetify())
  .mount('#app')
