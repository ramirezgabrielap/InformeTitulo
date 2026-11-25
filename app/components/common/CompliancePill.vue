<script setup lang="ts">
const props = defineProps<{
  compliance: number
  minimum: number
}>()

const isBelowMinimum = computed(() => props.compliance < props.minimum)
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full py-0.5 pr-[9px] pl-2 text-xs font-medium whitespace-nowrap tabular-nums"
    :class="isBelowMinimum ? 'bg-[#FEF1E7] text-danger' : 'bg-[#EAF2F9] text-[#0B4F7C]'"
  >
    <span class="size-1.5 rounded-full" :class="isBelowMinimum ? 'bg-orange' : 'bg-blue'" />
    {{ formatNumber(compliance, 1) }} % compliance
  </span>
</template>
