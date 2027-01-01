<script setup lang="ts">
import { ref } from 'vue'

import { useUpdateStore } from '../stores/update.ts'
import { getVersion } from '../utils/version.ts'

const update = useUpdateStore()
const isChecking = ref(false)
const result = ref<'latest' | 'failed'>()

const check = async () => {
  isChecking.value = true
  result.value = undefined
  try {
    if (!(await update.check())) {
      result.value = 'latest'
    }
  } catch (error) {
    console.error(error)
    result.value = 'failed'
  } finally {
    isChecking.value = false
  }
}
</script>

<template>
  <v-container max-width="600">
    <v-card title="Version" prepend-icon="mdi-update">
      <v-card-text>
        <p>Current version: {{ getVersion() }}</p>
        <p class="mt-2" role="status">
          <template v-if="update.isUpdateAvailable">
            A new version is available. Updating reloads the app, so save your work first.
          </template>
          <template v-else-if="result === 'latest'">You're using the latest version.</template>
          <template v-else-if="result === 'failed'">
            Couldn't check for updates. Check your connection and try again.
          </template>
        </p>
      </v-card-text>
      <v-card-text>
        <v-btn
          v-if="update.isUpdateAvailable"
          color="primary"
          text="Update"
          @click="update.update"
        />
        <v-btn
          v-else
          color="primary"
          text="Check for updates"
          :loading="isChecking"
          @click="check"
        />
      </v-card-text>
      <v-card-actions>
        <v-btn to="/" text="Back to home" />
      </v-card-actions>
    </v-card>
  </v-container>
</template>
