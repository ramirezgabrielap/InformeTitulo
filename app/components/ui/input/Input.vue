<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { useVModel } from '@vueuse/core'
import { cn } from 'cn'

const props = defineProps<{
  defaultValue?: string | number
  modelValue?: string | number
  class?: HTMLAttributes['class']
}>()

const emits = defineEmits<{
  (e: 'update:modelValue', payload: string | number): void
}>()

const modelValue = useVModel(props, 'modelValue', emits, {
  passive: true,
  defaultValue: props.defaultValue,
})
</script>

<template>
  <input
    v-model="modelValue"
    data-slot="input"
    :class="cn(
      'h-8 w-full min-w-0 rounded-sm border border-line bg-surface px-2.5 text-[13px] text-text outline-none transition-[border-color,box-shadow] placeholder:text-text-3 focus-visible:border-blue focus-visible:ring-3 focus-visible:ring-blue/15 aria-invalid:border-danger aria-invalid:focus-visible:ring-danger/15 disabled:cursor-not-allowed disabled:bg-app disabled:text-text-3',
      props.class,
    )"
  >
</template>
