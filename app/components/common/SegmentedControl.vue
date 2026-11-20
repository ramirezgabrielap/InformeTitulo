<script setup lang="ts">
defineProps<{
  options: { value: string, label: string }[]
  label: string
}>()

const selected = defineModel<string>({ required: true })
</script>

<template>
  <div role="radiogroup" :aria-label="label" class="flex gap-0.5 rounded-[7px] bg-[#F1F1F3] p-0.5">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      role="radio"
      :aria-checked="selected === option.value"
      class="h-7 flex-1 rounded-[5px] text-[12.5px] outline-none focus-visible:ring-3 focus-visible:ring-blue/15"
      :class="selected === option.value
        ? 'bg-surface font-medium text-blue shadow-[0_1px_2px_rgba(9,9,11,.08),0_0_0_1px_rgba(9,9,11,.04)]'
        : 'text-text-2 hover:text-text'"
      @click="selected = option.value"
    >
      {{ option.label }}
    </button>
  </div>
</template>
