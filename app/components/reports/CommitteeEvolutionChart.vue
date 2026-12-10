<script setup lang="ts">
const props = defineProps<{
  points: { month: string, percent: number | null }[]
}>()

const ORANGE = '#F76F15'
const lastIndex = computed(() => props.points.length - 1)

const option = computed(() => ({
  grid: { left: 52, right: 16, top: 16, bottom: 28 },
  tooltip: {
    ...CHART_TOOLTIP,
    trigger: 'item',
    formatter: ({ dataIndex, value }: { dataIndex: number, value: number }) => formatTooltip(
      capitalize(formatMonth(props.points[dataIndex]!.month)),
      `${formatNumber(value, 1)} % de instalaciones de Pago no autorizadas`
    )
  },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: props.points.map(point => formatShortMonth(point.month)),
    axisLine: { lineStyle: { color: '#E4E4E7' } },
    axisTick: { show: false },
    axisLabel: {
      interval: 0,
      fontSize: 11,
      fontFamily: 'Inter, "Segoe UI", Arial, sans-serif',
      color: (_: string, index: number) => index === lastIndex.value ? '#B4441A' : '#8E8E96',
      fontWeight: (_: string, index: number) => index === lastIndex.value ? 600 : 400
    }
  },
  yAxis: {
    type: 'value',
    scale: true,
    splitNumber: 3,
    axisLabel: { fontSize: 11, color: '#8E8E96', formatter: (value: number) => `${formatNumber(value, 1)} %` },
    splitLine: { lineStyle: { color: '#F1F1F3' } }
  },
  series: [{
    type: 'line',
    connectNulls: false,
    lineStyle: { color: ORANGE, width: 2.5 },
    symbol: 'circle',
    emphasis: { scale: 1.3 },
    data: props.points.map((point, index) => ({
      value: point.percent,
      symbolSize: index === lastIndex.value ? 10 : 7,
      itemStyle: index === lastIndex.value
        ? { color: ORANGE, borderColor: '#FFFFFF', borderWidth: 2 }
        : { color: '#FFFFFF', borderColor: ORANGE, borderWidth: 2 }
    }))
  }]
}))
</script>

<template>
  <div class="h-[230px] w-full">
    <VChart :option="option" autoresize class="size-full" />
  </div>
</template>
