<script setup lang="ts">
defineProps<{
  isAdmin: boolean
  compact?: boolean
}>()
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface font-medium whitespace-nowrap text-text-2"
    :class="compact ? 'px-1.5 text-[10.5px] leading-4' : 'px-[9px] py-0.5 text-xs'"
  >
    <span class="size-1.5 rounded-full" :class="isAdmin ? 'bg-blue' : 'bg-text-3'" />
    {{ getRoleLabel(isAdmin) }}
  </span>
</template>
