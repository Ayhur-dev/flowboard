<script setup lang="ts">
import { computed } from 'vue'
import { dueInfo } from '@/lib/dates'
import { useBoardStore } from '@/stores/board'
import type { Card, Member } from '@/types'

const props = defineProps<{ card: Card }>()
const store = useBoardStore()

const flashing = computed(() => store.flashing.has(props.card.id))
const due = computed(() => dueInfo(props.card.dueDate))
const people = computed(() =>
  props.card.assignees
    .map((id) => store.board?.members.find((member) => member.id === id))
    .filter((member): member is Member => Boolean(member)),
)
</script>

<template>
  <article class="card-tile" :class="{ flash: flashing }" :data-id="card.id">
    <div v-if="card.labels.length" class="mb-2 flex flex-wrap gap-1">
      <span v-for="label in card.labels.slice(0, 3)" :key="label" class="label-chip">
        {{ label }}
      </span>
    </div>
    <p class="wrap-break text-sm font-medium">{{ card.title }}</p>
    <div v-if="due || people.length" class="mt-2 flex items-center justify-between gap-2">
      <span v-if="due" class="due-chip" :class="due.tone">{{ due.label }}</span>
      <span v-else />
      <span class="flex">
        <span
          v-for="(person, index) in people.slice(0, 3)"
          :key="person.id"
          class="avatar avatar-sm"
          :class="{ '-ml-1.5': index > 0 }"
          :title="person.name"
        >
          {{ person.name.charAt(0).toUpperCase() }}
        </span>
      </span>
    </div>
  </article>
</template>
