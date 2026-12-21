<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { VueDraggable } from 'vue-draggable-plus'
import AddCardForm from '@/components/AddCardForm.vue'
import BoardCard from '@/components/BoardCard.vue'
import { useBoardStore } from '@/stores/board'
import type { ListWithCards } from '@/types'

const props = defineProps<{ list: ListWithCards }>()
const emit = defineEmits<{ openCard: [id: string] }>()
const store = useBoardStore()

const cards = computed({
  get: () => props.list.cards,
  set: (value) => store.setCards(props.list.id, value),
})

const editing = ref(false)
const draft = ref('')
const titleField = ref<HTMLInputElement | null>(null)
const confirming = ref(false)
let confirmTimer: number | undefined

async function startEdit() {
  if (!store.canEdit) return
  draft.value = props.list.title
  editing.value = true
  await nextTick()
  titleField.value?.select()
}

async function saveTitle() {
  if (!editing.value) return
  editing.value = false

  const value = draft.value.trim()
  if (value && value !== props.list.title) {
    await store.renameList(props.list.id, value)
  }
}

function cancelEdit() {
  editing.value = false
}

async function remove() {
  if (!confirming.value) {
    confirming.value = true
    confirmTimer = window.setTimeout(() => {
      confirming.value = false
    }, 3000)
    return
  }

  window.clearTimeout(confirmTimer)
  await store.deleteList(props.list.id)
}

async function onDropped(evt: { item: HTMLElement }) {
  const cardId = evt.item.dataset.id
  if (!cardId) return

  await nextTick()
  await store.commitCardMove(cardId, props.list.id)
}
</script>

<template>
  <section class="list-col glass" :data-id="list.id">
    <header class="list-head">
      <input
        v-if="editing"
        ref="titleField"
        v-model="draft"
        class="input py-1 text-sm font-semibold"
        maxlength="100"
        @keydown.enter.prevent="saveTitle"
        @keydown.esc="cancelEdit"
        @blur="saveTitle"
      />
      <h2
        v-else
        class="list-title"
        :title="store.canEdit ? 'Double-click to rename' : undefined"
        @dblclick="startEdit"
      >
        {{ list.title }}
      </h2>
      <span class="count">{{ list.cards.length }}</span>
      <button
        v-if="store.canEdit"
        type="button"
        class="icon-btn"
        :class="{ danger: confirming }"
        :aria-label="confirming ? 'Confirm deleting this list' : 'Delete list'"
        :title="
          confirming
            ? `Click again to delete this list and its ${list.cards.length} cards`
            : 'Delete list'
        "
        @click="remove"
      >
        <svg
          viewBox="0 0 24 24"
          class="h-4 w-4"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />
        </svg>
      </button>
    </header>

    <VueDraggable
      v-model="cards"
      class="cards-area"
      group="cards"
      :animation="200"
      ghost-class="drag-ghost"
      chosen-class="drag-chosen"
      fallback-class="drag-fallback"
      :force-fallback="true"
      :fallback-on-body="true"
      :delay="120"
      :delay-on-touch-only="true"
      :disabled="!store.canEdit"
      @update="onDropped"
      @add="onDropped"
    >
      <BoardCard
        v-for="(card, index) in list.cards"
        :key="card.id"
        :card="card"
        :style="{ '--i': index }"
        @click="emit('openCard', card.id)"
      />
    </VueDraggable>

    <AddCardForm v-if="store.canEdit" :list-id="list.id" />
  </section>
</template>
