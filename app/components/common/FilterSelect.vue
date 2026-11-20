<script setup lang="ts">
import { ChevronDown } from '@lucide/vue'

defineProps<{
  label: string
  options: { value: string, label: string }[]
}>()

const selected = defineModel<string>({ required: true })
</script>

<template>
  <span class="relative inline-flex">
    <select
      v-model="selected"
      :aria-label="label"
      class="h-7 cursor-pointer appearance-none rounded-sm border pr-[26px] pl-2.5 text-[12.5px] outline-none focus-visible:border-blue focus-visible:ring-3 focus-visible:ring-blue/15"
      :class="selected
        ? 'border-solid border-blue/45 bg-blue-soft font-medium text-[#0B4F7C]'
        : 'border-dashed border-[#D4D4D8] bg-transparent text-text-2 hover:border-solid hover:bg-[#FAFAFB]'"
    >
      <option value="">
        {{ label }}
      </option>
      <option v-for="option in options" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>
    <ChevronDown class="pointer-events-none absolute top-1/2 right-[9px] size-3 -translate-y-1/2 text-text-3" />
  </span>
</template>
