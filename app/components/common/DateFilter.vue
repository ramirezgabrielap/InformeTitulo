<script setup lang="ts">
defineProps<{
  label: string
  min?: string
  max?: string
}>()

const selected = defineModel<string>({ required: true })
</script>

<template>
  <label
    class="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-sm border pr-1.5 pl-2.5 text-[12.5px] focus-within:border-blue focus-within:ring-3 focus-within:ring-blue/15"
    :class="selected
      ? 'border-solid border-blue/45 bg-blue-soft font-medium text-[#0B4F7C]'
      : 'border-dashed border-[#D4D4D8] text-text-2 hover:border-solid hover:bg-[#FAFAFB]'"
  >
    <span :class="{ 'font-normal text-text-3': selected }">{{ label }}</span>
    <input
      v-model="selected"
      type="date"
      :min="min"
      :max="max"
      :aria-label="label"
      class="cursor-pointer bg-transparent tabular-nums outline-none"
      :class="{ 'text-text-3': !selected }"
    >
  </label>
</template>
