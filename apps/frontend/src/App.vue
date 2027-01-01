<script setup lang="ts">
import LoadingScreen from './components/LoadingScreen.vue'
</script>

<template>
  <v-app>
    <!-- Replace the code below with your own template -->
    <v-app-bar>
      <template v-slot:prepend>
        <v-app-bar-nav-icon></v-app-bar-nav-icon>
      </template>
      <v-app-bar-title>Vue base</v-app-bar-title>
    </v-app-bar>

    <!-- Replace the code below with your own template -->
    <v-main>
      <RouterView />
    </v-main>

    <LoadingScreen />
  </v-app>
</template>
