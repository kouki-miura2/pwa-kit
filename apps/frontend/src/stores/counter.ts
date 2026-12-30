import { defineStore } from 'pinia'
import { ref } from 'vue'

// Replace the code below with your own store definition
export const useCounterStore = defineStore('counter', () => {
  const count = ref(0)

  const increment = () => {
    count.value++
  }

  return { count, increment }
})
