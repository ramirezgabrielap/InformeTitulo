<script setup lang="ts">
import { ChevronDown } from '@lucide/vue'

defineProps<{
  id: string
  options: { value: number, label: string }[]
  placeholder?: string
  disabled?: boolean
  invalid?: boolean
}>()

const selected = defineModel<number | null>({ required: true })
</script>

<template>
  <span class="relative block">
    <select
      :id="id"
      v-model="selected"
      :disabled="disabled"
      :aria-invalid="invalid"
      class="h-8 w-full cursor-pointer appearance-none rounded-sm border border-line bg-surface pr-[26px] pl-2.5 text-[13px] text-text outline-none focus-visible:border-blue focus-visible:ring-3 focus-visible:ring-blue/15 aria-invalid:border-danger disabled:cursor-not-allowed disabled:bg-app disabled:text-text-3"
    >
      <option v-if="placeholder" :value="null">{{ placeholder }}</option>
      <option v-for="option in options" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>
    <ChevronDown class="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-text-3" />
  </span>
</template>
