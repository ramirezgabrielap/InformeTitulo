<script setup lang="ts">
import type { SpecialistLoad } from '#shared/types/reports'

const props = defineProps<{
  specialists: SpecialistLoad[]
  totalBrands: number
  totalPaidInstallations: number
}>()

const BAR_SHARE = 72

const { tooltip, showTooltip, hideTooltip } = useChartTooltip()

const columns = computed(() => [
  {
    title: 'Marcas asignadas',
    unit: 'marcas',
    total: props.totalBrands,
    getValue: (specialist: SpecialistLoad) => specialist.brands,
    barClass: 'bg-blue group-hover:bg-blue-hover',
    trackClass: 'rounded pl-1',
    isFirst: true
  },
  {
    title: 'Instalaciones “Pago”',
    unit: 'instalaciones “Pago”',
    total: props.totalPaidInstallations,
    getValue: (specialist: SpecialistLoad) => specialist.paidInstallations,
    barClass: 'bg-[#0B4F7C] group-hover:bg-[#083D60]',
    trackClass: 'ml-4 border-l border-line pl-5',
    isFirst: false
  }
].map(column => ({
  ...column,
  max: Math.max(0, ...props.specialists.map(column.getValue))
})))

function fullName(specialist: SpecialistLoad) {
  return `${specialist.name} ${specialist.lastName}`
}
</script>

<template>
  <div class="grid grid-cols-[150px_minmax(0,1fr)_minmax(0,1fr)] items-center gap-y-0.5 text-xs">
    <div />
    <div
      v-for="column in columns"
      :key="column.title"
      class="flex items-baseline gap-2 pb-2"
      :class="column.isFirst ? 'pl-1' : 'ml-4 border-l border-line pl-5'"
    >
      <b class="font-semibold text-text-2">{{ column.title }}</b>
      <span class="text-text-3">{{ formatNumber(column.total) }} en total</span>
    </div>

    <template v-for="specialist in specialists" :key="specialist.email">
      <div class="truncate pr-3.5 text-right text-[12.5px] text-text-2" :title="fullName(specialist)">
        {{ fullName(specialist) }}
      </div>
      <div
        v-for="column in columns"
        :key="column.title"
        class="group flex h-6 items-center gap-2 hover:bg-[#FAFAFB]"
        :class="column.trackClass"
        @mousemove="showTooltip($event, fullName(specialist),
                                `${formatNumber(column.getValue(specialist))} ${column.unit} · ${formatPercent(column.getValue(specialist), column.total)} del total`)"
        @mouseleave="hideTooltip"
      >
        <template v-if="column.getValue(specialist)">
          <div
            class="h-3.5 min-w-[3px] rounded-r"
            :class="column.barClass"
            :style="{ width: `${(column.getValue(specialist) / column.max) * BAR_SHARE}%` }"
          />
          <span class="shrink-0 whitespace-nowrap text-text-2 tabular-nums">
            {{ formatNumber(column.getValue(specialist)) }}
            <em class="ml-1 text-text-3 not-italic">{{ formatPercent(column.getValue(specialist), column.total) }}</em>
          </span>
        </template>
        <span v-else-if="column.isFirst" class="font-semibold text-danger">Sin marcas</span>
        <span v-else class="text-text-3">—</span>
      </div>
    </template>
    <ChartTooltip :tooltip="tooltip" />
  </div>
</template>
