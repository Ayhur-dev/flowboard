<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { GRADIENTS, PHOTOS, type BackgroundPreset } from '@/lib/backgrounds'
import { useBoardStore } from '@/stores/board'

const emit = defineEmits<{ close: [] }>()
const store = useBoardStore()

const groups: { title: string; items: BackgroundPreset[] }[] = [
  { title: 'Photos', items: PHOTOS },
  { title: 'Colours', items: GRADIENTS },
]

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape') emit('close')
}

onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="modal-backdrop light" @mousedown.self="emit('close')">
    <div class="modal-card" role="dialog" aria-modal="true" aria-label="Board background">
      <div class="mb-5 flex items-center justify-between gap-3">
        <h2 class="text-lg font-bold">Board background</h2>
        <button type="button" class="icon-btn" aria-label="Close" @click="emit('close')">
          &times;
        </button>
      </div>

      <section v-for="group in groups" :key="group.title" class="mb-5">
        <h3 class="field-label">{{ group.title }}</h3>
        <ul class="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <li v-for="preset in group.items" :key="preset.id">
            <button
              type="button"
              class="swatch"
              :class="{ active: store.board?.background === preset.id }"
              :aria-pressed="store.board?.background === preset.id"
              @click="store.setBackground(preset.id)"
            >
              <span class="swatch-preview block" :style="{ background: preset.thumb }" />
              <span class="mt-1.5 block text-xs font-semibold">{{ preset.name }}</span>
            </button>
          </li>
        </ul>
      </section>

      <p class="text-xs text-muted">
        Everyone on the board sees the change instantly. Only admins can change it.
      </p>
    </div>
  </div>
</template>
