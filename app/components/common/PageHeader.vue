<script setup lang="ts">
defineProps<{
  title: string
}>()
</script>

<template>
  <header class="flex h-[50px] items-center justify-between border-b border-line pr-4 pl-5">
    <div class="flex items-center gap-2.5">
      <h1 class="text-[13px] font-medium">
        {{ title }}
      </h1>
      <slot name="badge" />
    </div>
    <div class="flex items-center gap-2">
      <slot name="actions" />
    </div>
  </header>
</template>
