<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { VueDraggable } from 'vue-draggable-plus'
import AddListForm from '@/components/AddListForm.vue'
import BackgroundModal from '@/components/BackgroundModal.vue'
import BoardList from '@/components/BoardList.vue'
import CardModal from '@/components/CardModal.vue'
import MembersModal from '@/components/MembersModal.vue'
import { useBoardStore } from '@/stores/board'

const route = useRoute()
const router = useRouter()
const store = useBoardStore()

const boardId = computed(() => String(route.params.id))
const openCardId = ref<string | null>(null)
const membersOpen = ref(false)
const backgroundOpen = ref(false)
const editingTitle = ref(false)
const titleDraft = ref('')
const titleField = ref<HTMLInputElement | null>(null)
const confirmingDelete = ref(false)
let deleteTimer: number | undefined

const openCard = computed(() =>
  openCardId.value ? (store.findCard(openCardId.value)?.card ?? null) : null,
)

async function start() {
  openCardId.value = null
  membersOpen.value = false
  backgroundOpen.value = false
  editingTitle.value = false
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

async function startTitleEdit() {
  if (!store.isAdmin || !store.board) return

  titleDraft.value = store.board.title
  editingTitle.value = true
  await nextTick()
  titleField.value?.select()
}

async function saveTitle() {
  if (!editingTitle.value) return
  editingTitle.value = false

  const value = titleDraft.value.trim()
  if (value && value !== store.board?.title) {
    await store.renameBoard(value)
  }
}

async function removeBoard() {
  if (!confirmingDelete.value) {
    confirmingDelete.value = true
    deleteTimer = window.setTimeout(() => {
      confirmingDelete.value = false
    }, 3000)
    return
  }

  window.clearTimeout(deleteTimer)
  confirmingDelete.value = false

  if (await store.deleteBoard()) {
    await router.push({ name: 'boards' })
  }
}

onMounted(start)
watch(boardId, start)

onUnmounted(() => {
  window.clearTimeout(deleteTimer)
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
      <RouterLink :to="{ name: 'boards' }" class="btn btn-ghost mt-6">
        Back to your boards
      </RouterLink>
    </div>

    <div v-else-if="store.loading || !store.board" class="board-scroll pt-6">
      <div class="lists-row">
        <div v-for="n in 3" :key="n" class="list-col glass h-48 animate-pulse" />
      </div>
    </div>

    <template v-else>
      <header class="board-head">
        <div class="flex min-w-0 items-center gap-3">
          <input
            v-if="editingTitle"
            ref="titleField"
            v-model="titleDraft"
            class="input max-w-xs py-1 text-xl font-bold"
            maxlength="100"
            @keydown.enter.prevent="saveTitle"
            @keydown.esc="editingTitle = false"
            @blur="saveTitle"
          />
          <h1
            v-else
            class="truncate text-2xl font-bold tracking-tight"
            :class="{ 'cursor-text': store.isAdmin }"
            :title="store.isAdmin ? 'Double-click to rename' : undefined"
            @dblclick="startTitleEdit"
          >
            {{ store.board.title }}
          </h1>
          <span class="pill">{{ store.board.role }}</span>
        </div>

        <div class="flex items-center gap-4">
          <span class="flex items-center gap-2 text-xs text-muted">
            <span class="live-dot" :class="{ off: !store.online }" />
            {{ store.online ? 'Live' : 'Reconnecting...' }}
          </span>
          <button
            type="button"
            class="avatar-stack flex"
            aria-label="Open members"
            @click="membersOpen = true"
          >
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
          </button>
          <button type="button" class="btn btn-ghost" @click="membersOpen = true">Members</button>
          <button
            v-if="store.isAdmin"
            type="button"
            class="btn btn-ghost"
            @click="backgroundOpen = true"
          >
            Background
          </button>
          <button
            v-if="store.isOwner"
            type="button"
            class="btn btn-ghost"
            :class="{ 'text-danger': confirmingDelete }"
            @click="removeBoard"
          >
            {{ confirmingDelete ? 'Click again to delete' : 'Delete board' }}
          </button>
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
      <Transition name="modal">
        <MembersModal v-if="membersOpen && store.board" @close="membersOpen = false" />
      </Transition>
      <Transition name="modal">
        <BackgroundModal v-if="backgroundOpen && store.board" @close="backgroundOpen = false" />
      </Transition>
    </Teleport>

    <Transition name="toast">
      <p v-if="store.notice" class="toast glass" role="alert">{{ store.notice }}</p>
    </Transition>
  </div>
</template>
