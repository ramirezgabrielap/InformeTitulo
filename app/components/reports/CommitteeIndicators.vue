<script setup lang="ts">
import { Monitor, Package, Tag, TriangleAlert } from '@lucide/vue'
import type { CommitteeMetric } from '#shared/types/reports'
import type { StatItem } from '../common/StatsStrip.vue'

const props = defineProps<{
  indicators: Record<'unauthorizedPercent' | 'unauthorized' | 'paid' | 'brandsWithUnauthorized', CommitteeMetric>
  previousMonth: string
}>()

const previousLabel = computed(() => capitalize(formatMonth(props.previousMonth)))

const metrics = computed(() => [
  props.indicators.unauthorizedPercent,
  props.indicators.unauthorized,
  props.indicators.paid,
  props.indicators.brandsWithUnauthorized
])

const stats = computed<StatItem[]>(() => [
  { label: '% instalaciones Pago no autorizadas', icon: TriangleAlert, value: `${formatNumber(props.indicators.unauthorizedPercent.current, 1)} %`, isAlert: true },
  { label: 'Instalaciones Pago no autorizadas', icon: Monitor, value: formatNumber(props.indicators.unauthorized.current) },
  { label: 'Total instalaciones de Pago', icon: Package, value: formatNumber(props.indicators.paid.current) },
  { label: 'Marcas de Pago con no autorizados', icon: Tag, value: formatNumber(props.indicators.brandsWithUnauthorized.current) }
])

const roundToTenth = (value: number) => Math.round(value * 10) / 10

function formatVariation({ current, previous }: CommitteeMetric) {
  if (!previous) return ''
  const variation = ((current - previous) / previous) * 100
  const sign = variation > 0 ? '+' : variation < 0 ? '−' : ''
  return `${sign}${formatNumber(Math.abs(variation), 1)} %`
}
</script>

<template>
  <StatsStrip :items="stats" is-large>
    <template #detail="{ index }">
      <dd class="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-text-3">
        <template v-if="metrics[index]?.previous === null">
          <span>Sin cierre de {{ formatMonth(previousMonth) }} para comparar</span>
        </template>
        <template v-else-if="index === 0">
          <DeltaBadge :value="roundToTenth(metrics[0]!.current - metrics[0]!.previous!)" :decimals="1" unit=" pp" />
          <span>vs. {{ formatNumber(metrics[0]!.previous!, 1) }} %</span>
        </template>
        <template v-else>
          <DeltaBadge :value="metrics[index]!.current - metrics[index]!.previous!" :is-neutral="index === 2" />
          <span class="font-semibold text-text-2 tabular-nums">{{ formatVariation(metrics[index]!) }}</span>
        </template>
      </dd>
      <dd class="mt-1 text-xs text-text-3">
        <template v-if="index === 0">
          Compliance <b class="font-semibold text-text-2 tabular-nums">{{ formatNumber(100 - metrics[0]!.current, 1) }} %</b>
        </template>
        <template v-else-if="metrics[index]?.previous !== null">
          {{ previousLabel }}: <b class="font-semibold text-text-2 tabular-nums">{{ formatNumber(metrics[index]!.previous!) }}</b>
        </template>
      </dd>
    </template>
  </StatsStrip>
</template>
