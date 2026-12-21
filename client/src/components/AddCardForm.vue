<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { useBoardStore } from '@/stores/board'

const props = defineProps<{ listId: string }>()
const store = useBoardStore()

const open = ref(false)
const title = ref('')
const busy = ref(false)
const field = ref<HTMLTextAreaElement | null>(null)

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
  const ok = await store.createCard(props.listId, value)
  busy.value = false

  if (ok) {
    title.value = ''
    field.value?.focus()
  }
}
</script>

<template>
  <div class="px-2 pb-2">
    <button v-if="!open" type="button" class="add-btn" @click="show">+ Add a card</button>
    <form v-else class="space-y-2 px-1" @submit.prevent="submit">
      <textarea
        ref="field"
        v-model="title"
        rows="2"
        maxlength="200"
        placeholder="Card title"
        class="input resize-none"
        @keydown.enter.exact.prevent="submit"
        @keydown.esc="cancel"
      />
      <div class="flex items-center gap-2">
        <button type="submit" class="btn btn-primary" :disabled="busy || !title.trim()">
          Add card
        </button>
        <button type="button" class="btn btn-ghost" @click="cancel">Cancel</button>
      </div>
    </form>
  </div>
</template>
