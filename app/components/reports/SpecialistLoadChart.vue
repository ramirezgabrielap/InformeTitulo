<script setup lang="ts">
import type { SpecialistLoad, UnassignedLoad } from '#shared/types/reports'

const props = defineProps<{
  specialists: SpecialistLoad[]
  withoutSpecialist: UnassignedLoad
  totalBrands: number
  totalPaidInstallations: number
}>()

interface LoadRow {
  key: string
  label: string
  brands: number
  paidInstallations: number
  isUnassigned: boolean
}

const BAR_SHARE = 72

const { tooltip, showTooltip, hideTooltip } = useChartTooltip()

const rows = computed<LoadRow[]>(() => {
  const specialistRows = props.specialists.map(specialist => ({
    key: specialist.email,
    label: `${specialist.name} ${specialist.lastName}`,
    brands: specialist.brands,
    paidInstallations: specialist.paidInstallations,
    isUnassigned: false
  }))
  const {
    licensingBrands, externalBrands, pendingBrands,
    licensingPaidInstallations, externalPaidInstallations, pendingPaidInstallations
  } = props.withoutSpecialist
  const brands = licensingBrands + externalBrands + pendingBrands
  if (!brands) return specialistRows
  return [...specialistRows, {
    key: 'without-specialist',
    label: 'Sin especialista',
    brands,
    paidInstallations: licensingPaidInstallations + externalPaidInstallations + pendingPaidInstallations,
    isUnassigned: true
  }]
})

const columns = computed(() => [
  {
    title: 'Marcas',
    unit: 'marcas',
    total: props.totalBrands,
    getValue: (row: LoadRow) => row.brands,
    describeUnassigned: () => `${formatNumber(props.withoutSpecialist.licensingBrands)} de Administra Licen + ${formatNumber(props.withoutSpecialist.externalBrands)} externas + ${formatNumber(props.withoutSpecialist.pendingBrands)} pendientes de clasificación`,
    barClass: 'bg-blue group-hover:bg-blue-hover',
    trackClass: 'rounded pl-1',
    isFirst: true
  },
  {
    title: 'Instalaciones “Pago”',
    unit: 'instalaciones “Pago”',
    total: props.totalPaidInstallations,
    getValue: (row: LoadRow) => row.paidInstallations,
    describeUnassigned: () => `${formatNumber(props.withoutSpecialist.licensingPaidInstallations)} de Administra Licen + ${formatNumber(props.withoutSpecialist.externalPaidInstallations)} de externas + ${formatNumber(props.withoutSpecialist.pendingPaidInstallations)} de pendientes`,
    barClass: 'bg-[#0B4F7C] group-hover:bg-[#083D60]',
    trackClass: 'ml-4 border-l border-line pl-5',
    isFirst: false
  }
].map(column => ({
  ...column,
  max: Math.max(0, ...rows.value.map(column.getValue))
})))

function describe(column: typeof columns.value[number], row: LoadRow) {
  const value = column.getValue(row)
  const summary = `${formatNumber(value)} ${column.unit} · ${formatPercent(value, column.total)} del total`
  return row.isUnassigned ? `${summary} (${column.describeUnassigned()})` : summary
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

    <template v-for="row in rows" :key="row.key">
      <div class="truncate pr-3.5 text-right text-[12.5px]" :class="row.isUnassigned ? 'text-text-3 italic' : 'text-text-2'" :title="row.label">
        {{ row.label }}
      </div>
      <div
        v-for="column in columns"
        :key="column.title"
        class="group flex h-6 items-center gap-2 hover:bg-[#FAFAFB]"
        :class="column.trackClass"
        @mousemove="showTooltip($event, row.label, describe(column, row))"
        @mouseleave="hideTooltip"
      >
        <template v-if="column.getValue(row)">
          <div
            class="h-3.5 min-w-[3px] rounded-r"
            :class="row.isUnassigned ? 'bg-[#C9C9CF]' : column.barClass"
            :style="{ width: `${(column.getValue(row) / column.max) * BAR_SHARE}%` }"
          />
          <span class="shrink-0 whitespace-nowrap text-text-2 tabular-nums">
            {{ formatNumber(column.getValue(row)) }}
            <em class="ml-1 text-text-3 not-italic">{{ formatPercent(column.getValue(row), column.total) }}</em>
          </span>
        </template>
        <span v-else-if="column.isFirst" class="font-semibold text-danger">Sin marcas</span>
        <span v-else class="text-text-3">—</span>
      </div>
    </template>
    <ChartTooltip :tooltip="tooltip" />
  </div>
</template>
