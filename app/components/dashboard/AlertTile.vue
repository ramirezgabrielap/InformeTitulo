<script setup lang="ts">
import { ArrowRight } from '@lucide/vue'
import type { Component } from 'vue'
import type { RouteLocationRaw } from 'vue-router'

defineProps<{
  icon: Component
  count: number
  label: string
  action: string
  to: RouteLocationRaw
}>()
</script>

<template>
  <NuxtLink
    :to="to"
    class="group flex flex-col items-start rounded-lg border border-line bg-surface px-[18px] py-4 transition-[border-color,box-shadow] duration-100 hover:border-[#D4D4D8] hover:shadow-[0_2px_8px_rgba(16,24,40,.06)]"
  >
    <span class="flex items-center gap-2.5">
      <span class="grid size-7 place-items-center rounded-[7px] bg-[#FEF1E7]">
        <component :is="icon" class="size-[15px] text-orange" :stroke-width="1.8" />
      </span>
      <span class="text-[28px] leading-tight font-semibold tracking-[-0.8px] text-text tabular-nums">{{ formatNumber(count) }}</span>
    </span>
    <span class="mt-2 text-[13px] text-text-2">{{ label }}</span>
    <span class="mt-3.5 inline-flex items-center gap-[5px] text-[12.5px] font-medium text-blue group-hover:text-blue-hover">
      {{ action }}
      <ArrowRight class="size-3 transition-transform duration-100 group-hover:translate-x-0.5" :stroke-width="2.2" />
    </span>
  </NuxtLink>
</template>
