<script setup lang="ts">
import { onMounted, ref } from 'vue'
import axios from 'axios'

const status = ref('checking...')

onMounted(async () => {
  try {
    const { data } = await axios.get('/api/health')
    status.value = data.status
  } catch {
    status.value = 'unreachable'
  }
})
</script>

<template>
  <main class="flex min-h-screen items-center justify-center">
    <p class="text-2xl font-semibold">Server status: {{ status }}</p>
  </main>
</template>
