<script setup lang="ts">
defineProps<{
  value: number
  max: number
}>()
</script>

<template>
  <div class="h-2 overflow-hidden rounded bg-line-soft">
    <span class="block h-full rounded-r bg-blue" :style="{ width: `${max ? (value / max) * 100 : 0}%` }" />
  </div>
</template>
