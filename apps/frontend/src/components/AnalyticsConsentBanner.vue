<script setup lang="ts">
import { useAnalyticsConsentStore } from '../stores/analyticsConsent.ts'

const consent = useAnalyticsConsentStore()
</script>

<template>
  <!-- Part of the layout, so that it does not cover the screen -->
  <v-footer v-if="consent.isPending" app border="t" role="region" aria-label="利用状況の分析">
    <div class="banner">
      <p>
        アプリの改善のため、Google Analytics
        を使って利用状況を分析します。許可すると、Cookieを使用し、表示した画面や操作などの情報をGoogleに送信します。この選択は<RouterLink
          to="/settings"
          >設定</RouterLink
        >でいつでも変更できます。
      </p>
      <div class="actions">
        <!-- The same style for both, so as not to steer the choice -->
        <v-btn variant="outlined" text="許可しない" @click="consent.deny" />
        <v-btn variant="outlined" text="許可する" @click="consent.grant" />
      </div>
    </div>
  </v-footer>
</template>

<style scoped>
.banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  width: 100%;
  padding-block: 8px;
  font-size: 0.875rem;
}
.banner p {
  flex: 1 1 320px;
}
.banner a {
  color: inherit;
}
.actions {
  display: flex;
  gap: 8px;
}
</style>
