<script setup lang="ts">
import type { ChartTooltipState } from '~/composables/useChartTooltip'

defineProps<{
  tooltip: ChartTooltipState
}>()
</script>

<template>
  <div
    class="pointer-events-none fixed z-[70] rounded-md bg-[#18181B] px-2.5 py-2 text-xs leading-[1.4] text-white shadow-[0_6px_16px_rgba(0,0,0,.18)] transition-opacity duration-100"
    :class="tooltip.isVisible ? 'opacity-100' : 'opacity-0'"
    :style="{ left: `${tooltip.x}px`, top: `${tooltip.y}px` }"
  >
    <b class="block font-semibold">{{ tooltip.title }}</b>
    <span class="text-[#A1A1AA]">{{ tooltip.detail }}</span>
  </div>
</template>
