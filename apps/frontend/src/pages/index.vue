<script setup lang="ts">
import { useCounterStore } from '../stores/counter.ts'
import { useInstallStore } from '../stores/install.ts'
import { useLoadingStore } from '../stores/loading.ts'
import { logEvent } from '../utils/logging.ts'

// Replace the code below with your own script
const counter = useCounterStore()
const install = useInstallStore()

// Example of using the loading store to fetch items with a loading state
const loading = useLoadingStore()
const load = () =>
  loading.withLoading(
    () =>
      new Promise((resolve) => {
        setTimeout(resolve, 3000)
      }),
  )
</script>

<template>
  <!-- Replace the code below with your own template -->
  <div class="contents">
    <v-btn @click="counter.increment">Count is: {{ counter.count }}</v-btn><br />
    <v-btn @click="load">Load</v-btn><br />
    <v-btn @click="logEvent('mode_start', { mode: 'A' })">Start mode A</v-btn><br />
    <v-btn v-if="!install.isInstalled" to="/install">Install app</v-btn><br />
    <v-btn to="/version">Version</v-btn><br />
    <v-btn to="/licenses">Licenses</v-btn>
  </div>
</template>

<style scoped>
.contents {
  margin: 20px;
}
</style>
