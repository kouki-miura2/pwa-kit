<script setup lang="ts">
import { useLoadingStore } from '../stores/loading.ts'

const loading = useLoadingStore()
</script>

<template>
  <v-overlay
    :model-value="loading.isLoading"
    class="align-center justify-center"
    persistent
    no-click-animation
  >
    <!-- The dots are styled in index.html, shared with the initial loading screen -->
    <div class="loading-dots" role="status" aria-label="Loading">
      <span class="loading-dot"></span>
      <span class="loading-dot"></span>
      <span class="loading-dot"></span>
    </div>
  </v-overlay>
</template>
