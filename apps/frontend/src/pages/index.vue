<script setup lang="ts">
import { useCounterStore } from '../stores/counter.ts'

// Replace the code below with your own script
const counter = useCounterStore()
</script>

<template>
  <!-- Replace the code below with your own template -->
  <div class="contents">
    <v-btn @click="counter.increment">Count is: {{ counter.count }}</v-btn>
  </div>
</template>

<style scoped>
.contents {
  margin: 20px;
}
</style>
