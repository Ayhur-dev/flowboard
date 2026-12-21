<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { VueDraggable } from 'vue-draggable-plus'
import AddListForm from '@/components/AddListForm.vue'
import BoardList from '@/components/BoardList.vue'
import CardModal from '@/components/CardModal.vue'
import { useBoardStore } from '@/stores/board'
import { nextTick } from 'vue'

const route = useRoute()
const store = useBoardStore()

const boardId = computed(() => String(route.params.id))
const openCardId = ref<string | null>(null)
const openCard = computed(() =>
  openCardId.value ? (store.findCard(openCardId.value)?.card ?? null) : null,
)

async function start() {
  openCardId.value = null
  store.unlisten()
  store.reset()
  store.listen(boardId.value)
  await store.load(boardId.value)
}

async function onListDropped(evt: { item: HTMLElement }) {
  const listId = evt.item.dataset.id
  if (!listId) return

  await nextTick()
  await store.commitListMove(listId)
}

onMounted(start)
watch(boardId, start)

onUnmounted(() => {
  store.unlisten()
  store.reset()
})
</script>

<template>
  <div class="board-page">
    <div v-if="store.closed" class="glass rise m-auto max-w-sm rounded-2xl p-8 text-center">
      <h1 class="text-xl font-bold">
        {{
          store.closed === 'deleted'
            ? 'This board was deleted'
            : 'You no longer have access to this board'
        }}
      </h1>
      <RouterLink :to="{ name: 'boards' }" class="btn btn-primary mt-6">
        Back to your boards
      </RouterLink>
    </div>

    <div v-else-if="store.error" class="glass m-auto max-w-sm rounded-2xl p-8 text-center">
      <p class="text-danger">{{ store.error }}</p>
      <RouterLink :to="{ name: 'boards' }" class="btn btn-ghost mt-6"
        >Back to your boards</RouterLink
      >
    </div>

    <div v-else-if="store.loading || !store.board" class="board-scroll pt-6">
      <div class="lists-row">
        <div v-for="n in 3" :key="n" class="list-col glass h-48 animate-pulse" />
      </div>
    </div>

    <template v-else>
      <header class="board-head">
        <div class="flex min-w-0 items-center gap-3">
          <h1 class="truncate text-2xl font-bold tracking-tight">{{ store.board.title }}</h1>
          <span class="pill">{{ store.board.role }}</span>
        </div>
        <div class="flex items-center gap-4">
          <span class="flex items-center gap-2 text-xs text-muted">
            <span class="live-dot" :class="{ off: !store.online }" />
            {{ store.online ? 'Live' : 'Reconnecting...' }}
          </span>
          <div class="avatar-stack flex">
            <span
              v-for="member in store.board.members.slice(0, 5)"
              :key="member.id"
              class="avatar"
              :title="`${member.name} (${member.role})`"
            >
              {{ member.name.charAt(0).toUpperCase() }}
            </span>
            <span v-if="store.board.members.length > 5" class="avatar">
              +{{ store.board.members.length - 5 }}
            </span>
          </div>
        </div>
      </header>

      <div class="board-scroll">
        <div class="lists-row">
          <VueDraggable
            v-model="store.lists"
            class="lists-drag"
            group="lists"
            direction="horizontal"
            handle=".list-head"
            filter="input, button"
            :prevent-on-filter="false"
            :animation="220"
            ghost-class="drag-ghost"
            chosen-class="drag-chosen"
            fallback-class="drag-fallback"
            :force-fallback="true"
            :fallback-on-body="true"
            :delay="120"
            :delay-on-touch-only="true"
            :disabled="!store.canEdit"
            @update="onListDropped"
          >
            <BoardList
              v-for="list in store.lists"
              :key="list.id"
              :list="list"
              @open-card="openCardId = $event"
            />
          </VueDraggable>
          <AddListForm v-if="store.canEdit" />
        </div>
      </div>
    </template>

    <Teleport to="body">
      <Transition name="modal">
        <CardModal v-if="openCard" :key="openCard.id" :card="openCard" @close="openCardId = null" />
      </Transition>
    </Teleport>

    <Transition name="toast">
      <p v-if="store.notice" class="toast glass" role="alert">{{ store.notice }}</p>
    </Transition>
  </div>
</template>
