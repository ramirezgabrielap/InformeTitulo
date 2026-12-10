<script setup lang="ts">
defineProps<{
  title: string
  hasTable?: boolean
  caption?: string
}>()
</script>

<template>
  <section class="min-w-0 overflow-hidden rounded-lg border border-line">
    <header class="flex items-center justify-between gap-2" :class="hasTable ? 'border-b border-line px-3.5 py-3' : 'px-5 pt-4 pb-3.5'">
      <h2 class="text-[13px] font-semibold">
        {{ title }}
      </h2>
      <slot name="caption">
        <span v-if="caption" class="text-xs text-text-3 tabular-nums">{{ caption }}</span>
      </slot>
    </header>
    <div :class="{ 'px-5 pb-[18px]': !hasTable }">
      <slot />
    </div>
  </section>
</template>
