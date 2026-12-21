<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

const initial = computed(() => auth.user?.name.charAt(0).toUpperCase() ?? '?')

async function logout() {
  await auth.logout()
  await router.push({ name: 'login' })
}
</script>

<template>
  <header
    class="glass sticky top-0 z-30 flex h-14 items-center justify-between rounded-none border-x-0 border-t-0 px-6"
  >
    <RouterLink to="/" class="flex items-center gap-2.5">
      <span class="logo-mark">F</span>
      <span class="text-lg font-bold tracking-tight">Flowboard</span>
    </RouterLink>
    <div class="flex items-center gap-3">
      <ThemeToggle />
      <span class="avatar" :title="auth.user?.name">{{ initial }}</span>
      <button type="button" class="btn btn-ghost" @click="logout">Log out</button>
    </div>
  </header>
</template>
