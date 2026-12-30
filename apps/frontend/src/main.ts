import { createPinia } from 'pinia'
import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { routes } from 'vue-router/auto-routes'

import App from './App.vue'

import './style.css'

createApp(App)
  .use(createRouter({ history: createWebHistory(), routes }))
  .use(createPinia())
  .mount('#app')
