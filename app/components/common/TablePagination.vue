<script setup lang="ts">
import { ChevronDown, ChevronLeft, ChevronRight } from '@lucide/vue'

const props = defineProps<{
  total: number
  isPageSizeFixed?: boolean
}>()

const page = defineModel<number>('page', { required: true })
const pageSize = defineModel<number>('pageSize', { required: true })

const PAGE_SIZES = [25, 50, 100]

const pageCount = computed(() => Math.max(1, Math.ceil(props.total / pageSize.value)))
const firstShown = computed(() => (props.total === 0 ? 0 : (page.value - 1) * pageSize.value + 1))
const lastShown = computed(() => Math.min(page.value * pageSize.value, props.total))
const pageItems = computed(() => getPageItems(page.value, pageCount.value))
</script>

<template>
  <div class="flex items-center justify-between border-t border-line px-5 py-2.5 text-xs text-text-3">
    <span>Mostrando {{ formatNumber(firstShown) }}–{{ formatNumber(lastShown) }} de {{ formatNumber(total) }}</span>
    <nav class="flex items-center gap-1" aria-label="Paginación">
      <label v-if="!isPageSizeFixed" class="mr-2.5 flex items-center gap-1.5">
        Filas por página
        <span class="relative inline-flex">
          <select
            v-model.number="pageSize"
            class="h-[26px] appearance-none rounded-sm border border-line bg-surface pr-6 pl-2 text-xs text-text-2 outline-none focus-visible:border-blue"
          >
            <option v-for="size in PAGE_SIZES" :key="size" :value="size">{{ size }}</option>
          </select>
          <ChevronDown class="pointer-events-none absolute top-1/2 right-2 size-3 -translate-y-1/2" />
        </span>
      </label>
      <button
        type="button"
        class="grid h-[26px] min-w-[26px] place-items-center rounded-sm text-text-2 hover:bg-[#F4F4F5] disabled:opacity-40 disabled:hover:bg-transparent"
        :disabled="page === 1"
        aria-label="Página anterior"
        @click="page--"
      >
        <ChevronLeft class="size-3.5" />
      </button>
      <template v-for="(item, index) in pageItems" :key="index">
        <span v-if="item === null" class="px-1">…</span>
        <button
          v-else
          type="button"
          class="h-[26px] min-w-[26px] rounded-sm px-1.5 hover:bg-[#F4F4F5]"
          :class="item === page ? 'bg-[#F4F4F5] font-semibold text-text' : 'text-text-2'"
          :aria-current="item === page ? 'page' : undefined"
          @click="page = item"
        >
          {{ item }}
        </button>
      </template>
      <button
        type="button"
        class="grid h-[26px] min-w-[26px] place-items-center rounded-sm text-text-2 hover:bg-[#F4F4F5] disabled:opacity-40 disabled:hover:bg-transparent"
        :disabled="page === pageCount"
        aria-label="Página siguiente"
        @click="page++"
      >
        <ChevronRight class="size-3.5" />
      </button>
    </nav>
  </div>
</template>
