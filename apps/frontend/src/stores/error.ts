import { defineStore } from 'pinia'
import { ref } from 'vue'

const DEFAULT_MESSAGE = '問題が発生しました。もう一度お試しください。'
const RELOAD_MESSAGE = '画面を読み込めませんでした。アプリを再読み込みしてください。'

/** The error message shown over the current screen. */
export const useErrorStore = defineStore('error', () => {
  const message = ref<string>()
  /** Whether the app has to be reloaded to recover. */
  const needsReload = ref(false)

  /** Shows a message about an error, which goes only to the console. */
  const report = (error: unknown, userMessage = DEFAULT_MESSAGE) => {
    console.error(error)
    // Keep the message with the reload button, because other errors may follow from the same cause
    if (!needsReload.value) {
      message.value = userMessage
    }
  }

  /** Like `report`, but asks the user to reload the app. */
  const reportFatal = (error: unknown) => {
    report(error, RELOAD_MESSAGE)
    message.value = RELOAD_MESSAGE
    needsReload.value = true
  }

  const dismiss = () => {
    message.value = undefined
    needsReload.value = false
  }

  return { message, needsReload, report, reportFatal, dismiss }
})
