<script setup lang="ts">
import ThemeToggle from '@/components/ThemeToggle.vue'

defineProps<{ title: string; subtitle: string }>()
</script>

<template>
  <main class="relative grid min-h-screen place-items-center px-4">
    <div class="absolute right-5 top-5">
      <ThemeToggle />
    </div>
    <div class="glass rise w-full max-w-sm rounded-2xl p-8">
      <div class="mb-6 flex items-center gap-2.5">
        <span class="logo-mark">F</span>
        <span class="text-lg font-bold tracking-tight">Flowboard</span>
      </div>
      <h1 class="text-2xl font-bold tracking-tight">{{ title }}</h1>
      <p class="mb-6 mt-1 text-sm text-muted">{{ subtitle }}</p>
      <slot />
    </div>
  </main>
</template>
