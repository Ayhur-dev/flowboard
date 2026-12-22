<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from '@/components/AppHeader.vue'
import { findBackground, preload, type BackgroundPreset } from '@/lib/backgrounds'
import { useAuthStore } from '@/stores/auth'
import { useBoardStore } from '@/stores/board'

const auth = useAuthStore()
const boardStore = useBoardStore()
const route = useRoute()

const wanted = computed(() => {
  if (route.name !== 'board' || !boardStore.board) return null
  const found = findBackground(boardStore.board.background)
  return found.id === 'default' ? null : found
})

const shown = ref<BackgroundPreset | null>(null)
let token = 0

watch(
  wanted,
  async (next) => {
    const mine = ++token
    if (next?.image) await preload(next.image)
    if (mine === token) shown.value = next
  },
  { immediate: true },
)
</script>

<template>
  <div class="app-bg relative min-h-screen text-fg">
    <Transition name="bg">
      <div
        v-if="shown"
        :key="shown.id"
        class="board-bg"
        :class="{ photo: shown.kind === 'photo' }"
        :style="{ background: shown.css }"
      />
    </Transition>
    <AppHeader v-if="auth.user" />
    <div class="relative z-[1]">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </div>
  </div>
</template>
