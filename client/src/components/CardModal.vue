<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { fromDateInput, toDateInput } from '@/lib/dates'
import { useBoardStore } from '@/stores/board'
import type { Card } from '@/types'

const props = defineProps<{ card: Card }>()
const emit = defineEmits<{ close: [] }>()
const store = useBoardStore()

const title = ref(props.card.title)
const description = ref(props.card.description)
const labels = ref(props.card.labels.join(', '))
const due = ref(toDateInput(props.card.dueDate))
const assignees = ref([...props.card.assignees])
const saving = ref(false)
const confirming = ref(false)
const titleField = ref<HTMLInputElement | null>(null)
let confirmTimer: number | undefined

function toggleAssignee(id: string) {
  assignees.value = assignees.value.includes(id)
    ? assignees.value.filter((item) => item !== id)
    : [...assignees.value, id]
}

async function save() {
  const value = title.value.trim()
  if (!value || saving.value || !store.canEdit) return

  saving.value = true
  const ok = await store.updateCard(props.card.id, {
    title: value,
    description: description.value,
    labels: labels.value
      .split(',')
      .map((label) => label.trim().slice(0, 30))
      .filter(Boolean)
      .slice(0, 10),
    dueDate: fromDateInput(due.value),
    assignees: assignees.value,
  })
  saving.value = false

  if (ok) emit('close')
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
  if (await store.deleteCard(props.card.id)) emit('close')
}

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape') emit('close')
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) void save()
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
  titleField.value?.focus()
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
  window.clearTimeout(confirmTimer)
})
</script>

<template>
  <div class="modal-backdrop" @mousedown.self="emit('close')">
    <div class="modal-card" role="dialog" aria-modal="true" aria-label="Card details">
      <div class="mb-4 flex items-start gap-3">
        <input
          ref="titleField"
          v-model="title"
          class="input text-lg font-bold"
          maxlength="200"
          :disabled="!store.canEdit"
        />
        <button type="button" class="icon-btn" aria-label="Close" @click="emit('close')">
          &times;
        </button>
      </div>

      <label class="mb-4 block">
        <span class="field-label">Description</span>
        <textarea
          v-model="description"
          rows="4"
          maxlength="5000"
          class="input resize-y"
          placeholder="Add more detail..."
          :disabled="!store.canEdit"
        />
      </label>

      <div class="mb-4 grid gap-4 sm:grid-cols-2">
        <label class="block">
          <span class="field-label">Due date</span>
          <input v-model="due" type="date" class="input" :disabled="!store.canEdit" />
        </label>
        <label class="block">
          <span class="field-label">Labels (comma separated)</span>
          <input
            v-model="labels"
            class="input"
            placeholder="design, urgent"
            :disabled="!store.canEdit"
          />
        </label>
      </div>

      <div class="mb-6">
        <span class="field-label">Assignees</span>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="member in store.board?.members"
            :key="member.id"
            type="button"
            class="chip-toggle"
            :class="{ on: assignees.includes(member.id) }"
            :disabled="!store.canEdit"
            @click="toggleAssignee(member.id)"
          >
            <span class="avatar avatar-sm">{{ member.name.charAt(0).toUpperCase() }}</span>
            {{ member.name }}
          </button>
        </div>
      </div>

      <div v-if="store.canEdit" class="flex items-center justify-between gap-3">
        <button
          type="button"
          class="btn btn-ghost"
          :class="{ 'text-danger': confirming }"
          @click="remove"
        >
          {{ confirming ? 'Click again to delete' : 'Delete card' }}
        </button>
        <div class="flex gap-2">
          <button type="button" class="btn btn-ghost" @click="emit('close')">Cancel</button>
          <button
            type="button"
            class="btn btn-primary"
            :disabled="saving || !title.trim()"
            @click="save"
          >
            {{ saving ? 'Saving...' : 'Save' }}
          </button>
        </div>
      </div>
      <p v-else class="text-sm text-muted">You have view-only access to this board.</p>
    </div>
  </div>
</template>
