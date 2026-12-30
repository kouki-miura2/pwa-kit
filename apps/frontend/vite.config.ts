import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'
import { defineConfig } from 'vite-plus'
import VueRouter from 'vue-router/vite'

export default defineConfig({
  plugins: [VueRouter({}), vue(), vuetify({})],
})
