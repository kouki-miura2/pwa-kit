<script setup lang="ts">
import { ref } from 'vue'

import { useLoadingStore } from '../stores/loading.ts'
import type { License } from '../types/license.ts'

const loading = useLoadingStore()
const licenses = ref<Array<License>>([])
const hasFailed = ref(false)

const fetchLicenses = async (): Promise<Array<License>> => {
  const response = await fetch('/licenses.json')
  if (!response.ok) {
    throw new Error(`Failed to load the licenses: ${response.status}`)
  }
  return response.json()
}

const load = async () => {
  hasFailed.value = false
  try {
    licenses.value = await loading.withLoading(fetchLicenses)
  } catch (error) {
    console.error(error)
    hasFailed.value = true
  }
}

void load()
</script>

<template>
  <v-container max-width="800">
    <v-card title="Open source licenses" prepend-icon="mdi-license">
      <v-card-text>This app uses the following open source software.</v-card-text>

      <v-card-text v-if="hasFailed" role="alert">
        <p class="mb-4">Couldn't load the licenses.</p>
        <v-btn text="Try again" @click="load" />
      </v-card-text>

      <v-expansion-panels v-else multiple variant="accordion">
        <v-expansion-panel v-for="license in licenses" :key="`${license.name}@${license.version}`">
          <v-expansion-panel-title>
            <div>
              <div class="name">{{ license.name }}</div>
              <div class="text-medium-emphasis mt-1">
                {{ [license.version, license.identifier].filter(Boolean).join(' · ') }}
              </div>
            </div>
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <p v-if="license.note" class="note mb-3">{{ license.note }}</p>
            <!-- Focusable so that it can be scrolled with the keyboard -->
            <div class="license-text" tabindex="0">
              {{ license.text ?? 'No license text is provided.' }}
            </div>
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>

      <v-card-actions>
        <v-btn to="/" text="Back to home" />
      </v-card-actions>
    </v-card>
  </v-container>
</template>

<style scoped>
.name,
.note,
.license-text {
  overflow-wrap: anywhere;
}
.license-text {
  font-size: 0.875rem;
  white-space: pre-wrap;
  /* Keeps the list within reach when a long license is open */
  max-height: 50vh;
  overflow-y: auto;
}
</style>
