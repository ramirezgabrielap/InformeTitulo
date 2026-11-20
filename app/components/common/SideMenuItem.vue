<script setup lang="ts">
import type { Component } from 'vue'

defineProps<{
  label: string
  to: string
  icon: Component
}>()
</script>

<template>
  <NuxtLink
    :to="to"
    class="group flex h-7 w-full items-center gap-[9px] rounded-sm px-2.5 whitespace-nowrap text-text-2 transition-colors hover:bg-black/[.045] hover:text-text aria-[current=page]:bg-blue-soft aria-[current=page]:font-medium aria-[current=page]:text-blue"
  >
    <component :is="icon" class="size-[15px] flex-none stroke-[1.7] opacity-80 group-aria-[current=page]:opacity-100" />
    {{ label }}
  </NuxtLink>
</template>
