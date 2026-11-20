<script setup lang="ts">
const props = defineProps<{
  licensing: number
  external: number
  free: number
}>()

const segments = computed(() => [
  { name: 'Administra Licen', value: props.licensing, color: '#1376B8' },
  { name: 'Marca Externa', value: props.external, color: '#9AA6B2' },
  { name: 'Gratuita', value: props.free, color: '#DDE1E6' }
])

const total = computed(() => props.licensing + props.external + props.free)

const option = computed(() => ({
  tooltip: {
    ...CHART_TOOLTIP,
    trigger: 'item',
    formatter: ({ name, value }: { name: string, value: number }) =>
      formatTooltip(name, `${formatNumber(value)} marcas · ${formatPercent(value, total.value)}`)
  },
  series: [{
    type: 'pie',
    radius: [72, 94],
    padAngle: 1,
    startAngle: 90,
    label: { show: false },
    emphasis: { scale: true, scaleSize: 4 },
    data: segments.value
      .filter(segment => segment.value > 0)
      .map(segment => ({ name: segment.name, value: segment.value, itemStyle: { color: segment.color } }))
  }]
}))
</script>

<template>
  <div class="flex flex-wrap items-center gap-8 px-1 pt-1.5 pb-1">
    <div class="relative size-[200px] shrink-0">
      <VChart :option="option" autoresize class="size-full" />
      <div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <b class="text-[26px] font-semibold tracking-[-0.6px] tabular-nums">{{ formatPercent(licensing, total) }}</b>
        <span class="text-xs text-text-3">Licenciamiento</span>
      </div>
    </div>
    <ul class="flex flex-col gap-4">
      <li v-for="segment in segments" :key="segment.name" class="flex items-start gap-2.5">
        <i class="mt-[5px] size-2.5 shrink-0 rounded-[3px]" :style="{ background: segment.color }" />
        <div>
          <div class="text-[13px] font-semibold">{{ segment.name }}</div>
          <div class="text-[12.5px] text-text-3">
            <b class="font-semibold text-text tabular-nums">{{ formatNumber(segment.value) }}</b>
            marcas · {{ formatPercent(segment.value, total) }}
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>
