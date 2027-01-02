<script setup lang="ts">
import { useErrorStore } from '../stores/error.ts'

const errors = useErrorStore()
const reload = () => location.reload()
</script>

<template>
  <!-- At the top, so that it does not cover the update message -->
  <v-snackbar
    :model-value="errors.message !== undefined"
    :timeout="-1"
    color="error"
    location="top"
  >
    {{ errors.message }}
    <template #actions>
      <v-btn v-if="errors.needsReload" variant="text" text="再読み込み" @click="reload" />
      <v-btn variant="text" text="閉じる" @click="errors.dismiss" />
    </template>
  </v-snackbar>
</template>
