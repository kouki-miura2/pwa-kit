import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
import vuetify from 'vite-plugin-vuetify'
import { defineConfig } from 'vite-plus'
import VueRouter from 'vue-router/vite'

import { additionalLicenses } from './plugins/additionalLicenses.ts'

// Shown by src/pages/licenses.vue
const LICENSE_FILE = 'licenses.json'

export default defineConfig({
  build: {
    license: { fileName: LICENSE_FILE },
  },
  plugins: [
    VueRouter({}),
    vue(),
    vuetify({}),
    additionalLicenses(LICENSE_FILE),
    // Generates sw.js when building. It is registered in src/stores/update.ts.
    VitePWA({
      // A new version waits until the user chooses to update
      registerType: 'prompt',
      injectRegister: false,
      // Use public/manifest.webmanifest
      manifest: false,
      workbox: {
        // Opening these URLs, such as for a login callback or a download, has to reach the server
        navigateFallbackDenylist: [/^\/api(?:[/?]|$)/],
        globPatterns: ['**/*.{js,css,html,woff2,png,svg,webmanifest,json}'],
        // The Japanese fonts exceed the default of 2 MiB
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        // The defaults, plus `v`: the icon font's CSS requests `...woff2?v=7.4.47`, which is
        // cached without `v`, so the icons would be missing offline
        ignoreURLParametersMatching: [/^utm_/, /^fbclid$/, /^v$/],
      },
    }),
  ],
})
