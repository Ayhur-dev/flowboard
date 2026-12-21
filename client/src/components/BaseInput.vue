<script setup lang="ts">
defineProps<{ label: string; type?: string; autocomplete?: string }>()
const model = defineModel<string>({ required: true })
</script>

<template>
  <label class="block">
    <span class="mb-1.5 block text-sm font-medium">{{ label }}</span>
    <input
      v-model="model"
      :type="type ?? 'text'"
      :autocomplete="autocomplete"
      required
      class="input"
    />
  </label>
</template>
