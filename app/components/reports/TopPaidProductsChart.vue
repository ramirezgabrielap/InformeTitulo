<script setup lang="ts">
import type { TopPaidProduct } from '#shared/types/reports'

const props = defineProps<{
  products: TopPaidProduct[]
}>()

const BAR_SHARE = 88

const { tooltip, showTooltip, hideTooltip } = useChartTooltip()

const max = computed(() => Math.max(0, ...props.products.map(product => product.installations)))
</script>

<template>
  <div v-if="products.length" class="grid grid-cols-[240px_minmax(0,1fr)] items-center gap-x-3.5 gap-y-0.5 text-xs">
    <template v-for="product in products" :key="product.name">
      <div class="truncate text-right text-[12.5px] text-text-2" :title="product.name">
        {{ product.name }}
      </div>
      <div
        class="group flex h-6 items-center gap-2 rounded hover:bg-[#FAFAFB]"
        @mousemove="showTooltip($event, product.name, `${product.brand} · ${formatNumber(product.installations)} instalaciones`)"
        @mouseleave="hideTooltip"
      >
        <div
          class="h-3.5 min-w-[3px] rounded-r bg-blue group-hover:bg-blue-hover"
          :style="{ width: `${(product.installations / max) * BAR_SHARE}%` }"
        />
        <span class="shrink-0 text-text-2 tabular-nums">{{ formatNumber(product.installations) }}</span>
      </div>
    </template>
    <ChartTooltip :tooltip="tooltip" />
  </div>
  <p v-else class="text-xs text-text-3">
    Aún no hay productos de Pago.
  </p>
</template>
