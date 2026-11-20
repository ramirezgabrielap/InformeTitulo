<script setup lang="ts">
defineProps<{
  title: string
  hasTable?: boolean
}>()
</script>

<template>
  <section class="min-w-0 overflow-hidden rounded-lg border border-line">
    <h2
      class="text-[13px] font-semibold"
      :class="hasTable ? 'border-b border-line px-3.5 py-3' : 'px-5 pt-4 pb-3.5'"
    >
      {{ title }}
    </h2>
    <div :class="{ 'px-5 pb-[18px]': !hasTable }">
      <slot />
    </div>
  </section>
</template>
