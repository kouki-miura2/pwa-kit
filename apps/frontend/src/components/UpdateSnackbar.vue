<script setup lang="ts">
import { useRoute } from 'vue-router'

import { useUpdateStore } from '../stores/update.ts'

const route = useRoute()
const update = useUpdateStore()
</script>

<template>
  <!-- The version screen has its own update button -->
  <v-snackbar :model-value="update.isPromptVisible && route.path !== '/version'" :timeout="-1">
    新しいバージョンがあります。
    <template #actions>
      <v-btn variant="text" text="あとで" @click="update.dismiss" />
      <v-btn variant="text" text="更新" @click="update.update" />
    </template>
  </v-snackbar>
</template>
