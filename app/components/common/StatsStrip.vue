<script setup lang="ts">
export interface StatItem {
  label: string
  value: string
  highlight?: string
  detail?: string
  isAlert?: boolean
}

defineProps<{
  items: StatItem[]
}>()
</script>

<template>
  <div class="px-5 pt-5 pb-1">
    <dl class="grid grid-cols-4 rounded-lg border border-line">
      <div
        v-for="item in items"
        :key="item.label"
        class="px-[18px] pt-3.5 pb-4 not-first:border-l not-first:border-line"
      >
        <dt class="text-xs font-medium text-text-3">
          {{ item.label }}
        </dt>
        <dd
          class="mt-0.5 text-2xl leading-tight font-semibold tracking-[-0.6px] tabular-nums"
          :class="{ 'text-danger': item.isAlert }"
        >
          {{ item.value }}
        </dd>
        <dd v-if="item.highlight || item.detail" class="mt-0.5 text-xs text-text-3">
          <b v-if="item.highlight" class="font-semibold" :class="item.isAlert ? 'text-danger' : 'text-text-2'">{{ item.highlight }}</b>
          {{ item.detail }}
        </dd>
      </div>
    </dl>
  </div>
</template>
