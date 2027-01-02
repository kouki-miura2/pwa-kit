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
    <v-btn @click="counter.increment">カウント: {{ counter.count }}</v-btn>
    <v-btn @click="load">読み込み</v-btn>
    <v-btn @click="logEvent('mode_start', { mode: 'A' })">モードAを開始</v-btn>
    <v-btn v-if="!install.isInstalled" to="/install">アプリをインストール</v-btn>
    <v-btn to="/settings">設定</v-btn>
    <v-btn to="/version">バージョン情報</v-btn>
    <v-btn to="/licenses">ライセンス</v-btn>
  </div>
</template>

<style scoped>
/* Replace the code below with your own styles */
.v-btn {
  margin: 10px;
}
</style>
