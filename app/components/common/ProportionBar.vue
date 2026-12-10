<script setup lang="ts">
defineProps<{
  value: number
  max: number
  isAlert?: boolean
}>()
</script>

<template>
  <div class="h-2 overflow-hidden rounded bg-line-soft">
    <span class="block h-full rounded-r" :class="isAlert ? 'bg-orange' : 'bg-blue'" :style="{ width: `${max ? (value / max) * 100 : 0}%` }" />
  </div>
</template>
