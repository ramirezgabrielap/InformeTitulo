<script setup lang="ts">
import type { BrandAdministration } from '#shared/types/catalogs'

defineProps<{
  administration: BrandAdministration | null
  isFree: boolean
}>()
</script>

<template>
  <span
    v-if="isFree || !administration"
    class="inline-flex items-center rounded-full bg-[#F4F4F5] px-[9px] py-px text-xs font-medium whitespace-nowrap text-text-3"
  >
    {{ isFree ? 'Gratuita' : 'Pendiente' }}
  </span>
  <span
    v-else
    class="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface py-px pr-[9px] pl-2 text-xs font-medium whitespace-nowrap text-text-2"
  >
    <span class="size-1.5 rounded-full" :class="administration === 'LICENSING' ? 'bg-blue' : 'bg-[#A1A1AA]'" />
    {{ administration === 'LICENSING' ? 'Administra Licen' : 'Marca Externa' }}
  </span>
</template>
