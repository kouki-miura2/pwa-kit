<script setup lang="ts">
import { useInstallStore } from '../stores/install.ts'

const install = useInstallStore()
</script>

<template>
  <v-container max-width="600">
    <v-card title="アプリをインストール" prepend-icon="mdi-cellphone-arrow-down">
      <v-card-text v-if="install.isInstalled">
        アプリはインストール済みです。ホーム画面やアプリ一覧から開けます。
      </v-card-text>

      <template v-else>
        <v-card-text>
          インストールすると、ホーム画面やアプリ一覧から、アドレスバーのない画面で開けます。
        </v-card-text>

        <v-card-text v-if="install.canPrompt">
          <v-btn color="primary" prepend-icon="mdi-download" @click="install.install">
            インストール
          </v-btn>
        </v-card-text>

        <!-- iPhone and iPad have no API for installing apps, so explain the steps instead -->
        <v-card-text v-else-if="install.isIos">
          <ol class="steps">
            <li>
              Safariの共有ボタン（<v-icon
                icon="mdi-export-variant"
                size="small"
              />）をタップします。見つからない場合は、先にメニューボタン（<v-icon
                icon="mdi-dots-horizontal"
                size="small"
              />）をタップし、<strong>共有</strong>を選びます。
            </li>
            <li>
              <strong>ホーム画面に追加</strong>（<v-icon
                icon="mdi-plus-box-outline"
                size="small"
              />）を選びます。見つからない場合は、下にスクロールするか、残りの項目を表示してください。
            </li>
            <li>
              <strong>Webアプリとして開く</strong
              >が表示された場合は、オンのままにします。最後に<strong>追加</strong>をタップします。
            </li>
          </ol>
          <p class="mt-4">
            ほかのアプリの中でこのページを開いている場合は、先にSafariで開いてください。
          </p>
        </v-card-text>

        <v-card-text v-else>
          <ul class="steps">
            <li>
              ブラウザのメニューを開き、<strong>アプリをインストール</strong>または<strong>ホーム画面に追加</strong>を選びます。
            </li>
            <li>
              MacのSafariでは、<strong>ファイル</strong> &gt;
              <strong>Dockに追加</strong>を選びます。
            </li>
          </ul>
          <p class="mt-4">
            項目が見つからない場合は、すでにインストール済みか、ブラウザがアプリのインストールに対応していない可能性があります。
          </p>
        </v-card-text>
      </template>

      <v-card-actions>
        <v-btn to="/" text="ホームに戻る" />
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
