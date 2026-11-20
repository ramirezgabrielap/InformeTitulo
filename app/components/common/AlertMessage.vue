<script setup lang="ts">
import { CircleAlert, Info } from '@lucide/vue'

const props = defineProps<{
  variant: 'error' | 'info'
}>()

const isError = computed(() => props.variant === 'error')
</script>

<template>
  <div
    :role="isError ? 'alert' : 'status'"
    class="flex items-start gap-[9px] rounded-sm px-3 py-[9px] text-[12.5px]"
    :class="isError ? 'bg-[#FEF1E7] text-danger' : 'bg-blue-soft text-text-2'"
  >
    <component
      :is="isError ? CircleAlert : Info"
      class="mt-px size-[15px] flex-none stroke-[1.8]"
      :class="isError ? 'text-orange' : 'text-blue'"
    />
    <span><slot /></span>
  </div>
</template>
