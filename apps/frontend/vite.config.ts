import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite-plus'
import VueRouter from 'vue-router/vite'

export default defineConfig({
  plugins: [VueRouter({}), vue()],
})
