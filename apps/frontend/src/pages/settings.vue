<script setup lang="ts">
import { useAnalyticsConsentStore } from '../stores/analyticsConsent.ts'
import { useThemeStore } from '../stores/theme.ts'
import type { ThemeSetting } from '../stores/theme.ts'

const consent = useAnalyticsConsentStore()
const theme = useThemeStore()

const themeOptions: Array<{ value: ThemeSetting; label: string }> = [
  { value: 'system', label: '端末の設定に合わせる' },
  { value: 'light', label: 'ライト' },
  { value: 'dark', label: 'ダーク' },
]
</script>

<template>
  <v-container max-width="600">
    <v-card title="設定" prepend-icon="mdi-cog">
      <v-card-text>
        <v-radio-group
          label="テーマ"
          :model-value="theme.setting"
          hide-details
          @update:model-value="(value) => value && theme.setSetting(value)"
        >
          <v-radio
            v-for="option in themeOptions"
            :key="option.value"
            :value="option.value"
            :label="option.label"
          />
        </v-radio-group>
      </v-card-text>

      <v-card-text v-if="consent.isRequired">
        <v-switch
          label="利用状況の分析を許可する"
          color="primary"
          :model-value="consent.isGranted"
          hint="Google Analytics を使い、Cookieを使用して、表示した画面や操作などの情報をGoogleに送信します。"
          persistent-hint
          @update:model-value="(isAllowed) => (isAllowed ? consent.grant() : consent.deny())"
        />
      </v-card-text>

      <v-card-actions>
        <v-btn to="/" text="ホームに戻る" />
      </v-card-actions>
    </v-card>
  </v-container>
</template>
