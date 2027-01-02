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
    <v-card title="バージョン情報" prepend-icon="mdi-update">
      <v-card-text>
        <p>現在のバージョン: {{ getVersion() }}</p>
        <p class="mt-2" role="status">
          <template v-if="update.isUpdateAvailable">
            新しいバージョンがあります。更新するとアプリが再読み込みされるため、先に作業内容を保存してください。
          </template>
          <template v-else-if="result === 'latest'">最新バージョンです。</template>
          <template v-else-if="result === 'failed'">
            更新を確認できませんでした。接続を確認して、もう一度お試しください。
          </template>
        </p>
      </v-card-text>
      <v-card-text>
        <v-btn v-if="update.isUpdateAvailable" color="primary" text="更新" @click="update.update" />
        <v-btn v-else color="primary" text="更新を確認" :loading="isChecking" @click="check" />
      </v-card-text>
      <v-card-actions>
        <v-btn to="/" text="ホームに戻る" />
      </v-card-actions>
    </v-card>
  </v-container>
</template>
