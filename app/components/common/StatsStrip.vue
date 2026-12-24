<script setup lang="ts">
import type { Component } from 'vue'

export interface StatItem {
  label: string
  value: string
  icon?: Component
  lead?: string
  highlight?: string
  detail?: string
  note?: { highlight: string, detail: string }
  isAlert?: boolean
}

defineProps<{
  items: StatItem[]
  isLarge?: boolean
}>()
</script>

<template>
  <div class="px-5 pt-5 pb-1">
    <dl class="grid rounded-lg border border-line" :style="{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }">
      <div
        v-for="(item, index) in items"
        :key="item.label"
        class="px-[18px] pt-3.5 pb-4 not-first:border-l not-first:border-line"
      >
        <dt class="flex items-center gap-1.5 text-xs font-medium text-text-3">
          <component :is="item.icon" v-if="item.icon" class="size-3.5 shrink-0" :class="{ 'text-orange': item.isAlert }" />
          {{ item.label }}
        </dt>
        <dd
          class="mt-0.5 leading-tight font-semibold tabular-nums"
          :class="[isLarge ? 'text-[28px] tracking-[-0.8px]' : 'text-2xl tracking-[-0.6px]', { 'text-danger': item.isAlert }]"
        >
          {{ item.value }}
        </dd>
        <slot name="detail" :item="item" :index="index" />
        <dd v-if="item.highlight || item.detail" class="mt-0.5 text-xs text-text-3">
          {{ item.lead }}
          <b v-if="item.highlight" class="font-semibold" :class="item.isAlert ? 'text-danger' : 'text-text-2'">{{ item.highlight }}</b>
          {{ item.detail }}
        </dd>
        <dd v-if="item.note" class="mt-0.5 text-xs text-text-3">
          <b class="font-semibold" :class="item.isAlert ? 'text-danger' : 'text-text-2'">{{ item.note.highlight }}</b>
          {{ item.note.detail }}
        </dd>
      </div>
    </dl>
  </div>
</template>
