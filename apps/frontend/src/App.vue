<script setup lang="ts">
import LoadingScreen from './components/LoadingScreen.vue'
import UpdateSnackbar from './components/UpdateSnackbar.vue'
import { useInstallStore } from './stores/install.ts'
import { useUpdateStore } from './stores/update.ts'
import { logEvent } from './utils/logging.ts'

// Create the store at startup so that it doesn't miss the browser's install events
const install = useInstallStore()
logEvent('app_start', { display_mode: install.isInstalled ? 'standalone' : 'browser' })

// The service worker exists only in production builds
const update = useUpdateStore()
if (import.meta.env.PROD) {
  void update.start()
}
</script>

<template>
  <v-app>
    <!-- Replace the code below with your own template -->
    <v-app-bar>
      <template v-slot:prepend>
        <v-app-bar-nav-icon></v-app-bar-nav-icon>
      </template>
      <v-app-bar-title>PWA Kit</v-app-bar-title>
    </v-app-bar>

    <!-- Replace the code below with your own template -->
    <v-main>
      <RouterView />
    </v-main>

    <UpdateSnackbar />
    <LoadingScreen />
  </v-app>
</template>
