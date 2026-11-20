<script setup lang="ts">
import { Search } from '@lucide/vue'

defineProps<{
  placeholder: string
  matchCount: number
  hasActiveFilters?: boolean
}>()

const emit = defineEmits<{ clearFilters: [] }>()
const search = defineModel<string>('search', { required: true })
</script>

<template>
  <div class="mt-3 flex items-center gap-1.5 border-y border-line px-5 py-2.5">
    <div class="relative mr-1 w-60">
      <Search class="pointer-events-none absolute top-1/2 left-[9px] size-3.5 -translate-y-1/2 stroke-[1.8] text-text-3" />
      <input
        v-model="search"
        type="search"
        :placeholder="placeholder"
        :aria-label="placeholder"
        class="h-7 w-full rounded-sm border border-transparent bg-[#F4F4F5] pr-2.5 pl-[29px] text-[13px] outline-none transition-[background-color,border-color,box-shadow] placeholder:text-text-3 focus:border-blue focus:bg-surface focus:ring-3 focus:ring-blue/15"
      >
    </div>
    <slot />
    <button
      v-if="hasActiveFilters"
      type="button"
      class="h-7 px-1.5 text-xs text-text-3 hover:text-blue"
      @click="emit('clearFilters')"
    >
      Limpiar filtros
    </button>
    <span class="flex-1" />
    <span v-if="search.trim()" class="text-xs text-text-3">
      {{ formatNumber(matchCount) }} {{ matchCount === 1 ? 'coincidencia' : 'coincidencias' }}
    </span>
  </div>
</template>
