<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api, errorMessage } from '@/lib/api'
import { findBackground } from '@/lib/backgrounds'
import { socket } from '@/lib/socket'
import type { BoardSummary } from '@/types'

const router = useRouter()

const boards = ref<BoardSummary[]>([])
const title = ref('')
const error = ref('')
const loading = ref(true)
const creating = ref(false)

async function load() {
  try {
    const { data } = await api.get<{ boards: BoardSummary[] }>('/boards')
    boards.value = data.boards
    error.value = ''
  } catch (err) {
    error.value = errorMessage(err)
  } finally {
    loading.value = false
  }
}

async function create() {
  const value = title.value.trim()
  if (!value) return

  creating.value = true
  error.value = ''
  try {
    const { data } = await api.post<{ board: BoardSummary }>('/boards', { title: value })
    title.value = ''
    await router.push({ name: 'board', params: { id: data.board.id } })
  } catch (err) {
    error.value = errorMessage(err)
  } finally {
    creating.value = false
  }
}

onMounted(() => {
  load()
  socket.on('board:added', load)
  socket.on('board:access-revoked', load)
})

onUnmounted(() => {
  socket.off('board:added', load)
  socket.off('board:access-revoked', load)
})
</script>

<template>
  <main class="mx-auto max-w-5xl px-6 py-10">
    <h1 class="text-3xl font-bold tracking-tight">Your boards</h1>
    <p class="mb-8 mt-1 text-muted">Create a board, or open one you've been invited to.</p>

    <form class="mb-10 flex gap-3" @submit.prevent="create">
      <input v-model="title" class="input min-w-0" placeholder="New board title" maxlength="100" />
      <button type="submit" class="btn btn-primary shrink-0" :disabled="creating || !title.trim()">
        {{ creating ? 'Creating...' : 'Create board' }}
      </button>
    </form>

    <p v-if="error" class="mb-4 text-sm text-danger">{{ error }}</p>

    <div v-if="loading" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div v-for="n in 3" :key="n" class="glass h-28 animate-pulse rounded-2xl" />
    </div>

    <p v-else-if="boards.length === 0" class="glass rounded-2xl p-8 text-center text-muted">
      No boards yet. Create your first one above.
    </p>

    <TransitionGroup
      v-else
      name="tile"
      tag="ul"
      appear
      class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      <li v-for="(board, index) in boards" :key="board.id" :style="{ '--i': index }">
        <RouterLink
          :to="{ name: 'board', params: { id: board.id } }"
          class="glass lift block rounded-2xl p-5"
        >
          <div
            class="mb-3 h-12 rounded-xl border border-line"
            :style="{ background: findBackground(board.background).thumb }"
          />
          <h2 class="truncate text-lg font-semibold">{{ board.title }}</h2>
          <span class="pill mt-3">{{ board.role }}</span>
        </RouterLink>
      </li>
    </TransitionGroup>
  </main>
</template>
