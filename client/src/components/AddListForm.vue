<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { useBoardStore } from '@/stores/board'

const store = useBoardStore()

const open = ref(false)
const title = ref('')
const busy = ref(false)
const field = ref<HTMLInputElement | null>(null)

async function show() {
  open.value = true
  await nextTick()
  field.value?.focus()
}

function cancel() {
  open.value = false
  title.value = ''
}

async function submit() {
  const value = title.value.trim()
  if (!value || busy.value) return

  busy.value = true
  const ok = await store.createList(value)
  busy.value = false

  if (ok) {
    title.value = ''
    field.value?.focus()
  }
}
</script>

<template>
  <div class="list-col add-tile">
    <button v-if="!open" type="button" class="add-btn" @click="show">+ Add another list</button>
    <form v-else class="space-y-2 p-3" @submit.prevent="submit">
      <input
        ref="field"
        v-model="title"
        class="input"
        placeholder="List title"
        maxlength="100"
        @keydown.esc="cancel"
      />
      <div class="flex items-center gap-2">
        <button type="submit" class="btn btn-primary" :disabled="busy || !title.trim()">
          Add list
        </button>
        <button type="button" class="btn btn-ghost" @click="cancel">Cancel</button>
      </div>
    </form>
  </div>
</template>
