<script setup lang="ts">
import { watch } from 'vue'
import { useTheme } from 'vuetify'

import AnalyticsConsentBanner from './components/AnalyticsConsentBanner.vue'
import ErrorSnackbar from './components/ErrorSnackbar.vue'
import LoadingScreen from './components/LoadingScreen.vue'
import UpdateSnackbar from './components/UpdateSnackbar.vue'
import { useInstallStore } from './stores/install.ts'
import { useThemeStore } from './stores/theme.ts'
import { useUpdateStore } from './stores/update.ts'
import { applyColorScheme } from './utils/colorScheme.ts'

// Create the store at startup so that it doesn't miss the browser's install events
useInstallStore()

const theme = useThemeStore()
const vuetifyTheme = useTheme()
watch(
  () => theme.setting,
  (setting) => vuetifyTheme.change(setting),
)
// Also changes with the setting of the device
watch(() => vuetifyTheme.current.value.dark, applyColorScheme, { immediate: true })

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

    <AnalyticsConsentBanner />
    <ErrorSnackbar />
    <UpdateSnackbar />
    <LoadingScreen />
  </v-app>
</template>
