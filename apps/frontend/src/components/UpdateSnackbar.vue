<script setup lang="ts">
import { useRoute } from 'vue-router'

import { useUpdateStore } from '../stores/update.ts'

const route = useRoute()
const update = useUpdateStore()
</script>

<template>
  <!-- The version screen has its own update button -->
  <v-snackbar :model-value="update.isPromptVisible && route.path !== '/version'" :timeout="-1">
    A new version is available.
    <template #actions>
      <v-btn variant="text" text="Later" @click="update.dismiss" />
      <v-btn variant="text" text="Update" @click="update.update" />
    </template>
  </v-snackbar>
</template>
