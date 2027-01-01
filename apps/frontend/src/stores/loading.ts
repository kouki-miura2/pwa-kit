import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export const useLoadingStore = defineStore('loading', () => {
  const runningCount = ref(0)
  const isLoading = computed(() => runningCount.value > 0)

  /** Shows the loading screen while the task runs, and returns the task's result. */
  const withLoading = async <T>(task: () => Promise<T>) => {
    runningCount.value++
    try {
      return await task()
    } finally {
      runningCount.value--
    }
  }

  return { runningCount, isLoading, withLoading }
})
