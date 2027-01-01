<script setup lang="ts">
import LoadingScreen from './components/LoadingScreen.vue'
import { useInstallStore } from './stores/install.ts'

// Create the store at startup so that it doesn't miss the browser's install events
useInstallStore()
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

    <LoadingScreen />
  </v-app>
</template>
