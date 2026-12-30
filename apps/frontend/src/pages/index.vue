<script setup lang="ts">
import { useCounterStore } from '../stores/counter.ts'

// Replace the code below with your own script
const counter = useCounterStore()
</script>

<template>
  <!-- Replace the code below with your own template -->
  <button type="button" @click="counter.increment">count: {{ counter.count }}</button>
</template>
