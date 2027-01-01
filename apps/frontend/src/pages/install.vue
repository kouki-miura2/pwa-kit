<script setup lang="ts">
import { useInstallStore } from '../stores/install.ts'

const install = useInstallStore()
</script>

<template>
  <v-container max-width="600">
    <v-card title="Install app" prepend-icon="mdi-cellphone-arrow-down">
      <v-card-text v-if="install.isInstalled">
        The app is installed. You can open it from your home screen or app list.
      </v-card-text>

      <template v-else>
        <v-card-text>
          Install the app to open it from your home screen or app list, without the browser's
          address bar.
        </v-card-text>

        <v-card-text v-if="install.canPrompt">
          <v-btn color="primary" prepend-icon="mdi-download" @click="install.install">
            Install
          </v-btn>
        </v-card-text>

        <!-- iPhone and iPad have no API for installing apps, so explain the steps instead -->
        <v-card-text v-else-if="install.isIos">
          <ol class="steps">
            <li>
              Tap the Share button (<v-icon icon="mdi-export-variant" size="small" />) in Safari. If
              you don't see it, tap the menu button (<v-icon
                icon="mdi-dots-horizontal"
                size="small"
              />) first, then <strong>Share</strong>.
            </li>
            <li>
              Choose <strong>Add to Home Screen</strong> (<v-icon
                icon="mdi-plus-box-outline"
                size="small"
              />). If you don't see it, scroll down or tap <strong>View More</strong>.
            </li>
            <li>
              If <strong>Open as Web App</strong> is shown, keep it on. Then tap
              <strong>Add</strong>.
            </li>
          </ol>
          <p class="mt-4">If you opened this page inside another app, open it in Safari first.</p>
        </v-card-text>

        <v-card-text v-else>
          <ul class="steps">
            <li>
              Open the browser menu and choose <strong>Install app</strong> or
              <strong>Add to Home screen</strong>.
            </li>
            <li>
              In Safari on a Mac, choose <strong>File</strong> &gt; <strong>Add to Dock</strong>.
            </li>
          </ul>
          <p class="mt-4">
            If you can't find these options, the app may already be installed, or your browser may
            not support installing apps.
          </p>
        </v-card-text>
      </template>

      <v-card-actions>
        <v-btn to="/" text="Back to home" />
      </v-card-actions>
    </v-card>
  </v-container>
</template>

<style scoped>
.steps {
  display: grid;
  gap: 12px;
  padding-inline-start: 24px;
}
</style>
