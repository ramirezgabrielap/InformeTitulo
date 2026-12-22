<script setup lang="ts">
import { UserX } from '@lucide/vue'
import type { ManagementBrandsSummary, ManagementSpecialistRow } from '#shared/types/reports'

const props = defineProps<{
  specialists: ManagementSpecialistRow[]
  withoutSpecialist: ManagementBrandsSummary
}>()

const LICENSING_COLOR = '#1376B8'
const EXTERNAL_COLOR = '#9AA6B2'

const { tooltip, showTooltip, hideTooltip } = useChartTooltip()

const maxUnauthorized = computed(() => Math.max(props.withoutSpecialist.unauthorized, ...props.specialists.map(row => row.unauthorized)))

function width(value: number) {
  return `${maxUnauthorized.value ? (value / maxUnauthorized.value) * 100 : 0}%`
}

function unauthorizedShare(unauthorized: number, installations: number) {
  return installations ? `${formatNumber((unauthorized / installations) * 100, 1)} %` : '—'
}

function breakdown(licensing: number, external: number) {
  return `${formatNumber(licensing)} en marcas Licen · ${formatNumber(external)} en marcas externas`
}
</script>

<template>
  <table class="w-full table-fixed border-collapse text-left text-[12.5px]">
    <thead>
      <tr class="h-[30px] border-b border-line text-[11.5px] text-text-3">
        <th class="w-9 pl-3 font-medium">#</th>
        <th class="w-[250px] px-3 font-medium">Especialista</th>
        <th class="w-[100px] px-3 text-right font-medium">Marcas Licen</th>
        <th class="w-[116px] px-3 text-right font-medium">Marcas externas</th>
        <th class="w-[132px] px-3 text-right font-medium">Instalaciones Pago</th>
        <th class="px-5 font-medium">No autorizadas</th>
        <th class="w-[80px] px-3" />
        <th class="w-[90px] px-3 text-right font-medium">% no aut.</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="(row, index) in specialists" :key="row.name" class="h-[34px] border-b border-line-soft">
        <td class="pl-3 text-text-3 tabular-nums">{{ index + 1 }}</td>
        <td class="px-3"><SpecialistName :full-name="row.name" :has-brands="row.licensingBrands + row.externalBrands > 0" /></td>
        <td class="px-3 text-right tabular-nums" :class="{ 'text-text-3': !row.licensingBrands }">{{ formatNumber(row.licensingBrands) }}</td>
        <td class="px-3 text-right tabular-nums" :class="{ 'text-text-3': !row.externalBrands }">{{ formatNumber(row.externalBrands) }}</td>
        <td class="px-3 text-right tabular-nums">
          <span v-if="row.installations">{{ formatNumber(row.installations) }}</span>
          <span v-else class="text-text-3">—</span>
        </td>
        <td class="px-5">
          <div
            v-if="row.unauthorized"
            class="flex h-2 overflow-hidden rounded bg-line-soft"
            @mousemove="showTooltip($event, row.name, breakdown(row.licensingUnauthorized, row.externalUnauthorized))"
            @mouseleave="hideTooltip"
          >
            <span class="h-full" :style="{ width: width(row.licensingUnauthorized), background: LICENSING_COLOR }" />
            <span class="h-full" :style="{ width: width(row.externalUnauthorized), background: EXTERNAL_COLOR }" />
          </div>
        </td>
        <td class="px-3 text-right font-semibold tabular-nums">
          <span v-if="row.unauthorized">{{ formatNumber(row.unauthorized) }}</span>
          <span v-else class="font-normal text-text-3">—</span>
        </td>
        <td class="px-3 text-right tabular-nums">{{ unauthorizedShare(row.unauthorized, row.installations) }}</td>
      </tr>
      <tr class="h-[34px] bg-[#FFF8F3]">
        <td />
        <td class="px-3">
          <span class="inline-flex items-center gap-[9px]">
            <span class="grid size-6 place-items-center rounded-full bg-[#FEF1E7] text-danger"><UserX class="size-3.5" /></span>
            Sin especialista
          </span>
        </td>
        <td class="px-3 text-right tabular-nums" :class="{ 'text-text-3': !withoutSpecialist.licensingBrands }">{{ formatNumber(withoutSpecialist.licensingBrands) }}</td>
        <td class="px-3 text-right tabular-nums">{{ formatNumber(withoutSpecialist.externalBrands) }}</td>
        <td class="px-3 text-right tabular-nums">{{ formatNumber(withoutSpecialist.installations) }}</td>
        <td class="px-5">
          <div
            v-if="withoutSpecialist.unauthorized"
            class="flex h-2 overflow-hidden rounded bg-line-soft"
            @mousemove="showTooltip($event, 'Sin especialista', breakdown(withoutSpecialist.licensingUnauthorized, withoutSpecialist.externalUnauthorized))"
            @mouseleave="hideTooltip"
          >
            <span class="h-full" :style="{ width: width(withoutSpecialist.licensingUnauthorized), background: LICENSING_COLOR }" />
            <span class="h-full" :style="{ width: width(withoutSpecialist.externalUnauthorized), background: EXTERNAL_COLOR }" />
          </div>
        </td>
        <td class="px-3 text-right font-semibold tabular-nums">{{ formatNumber(withoutSpecialist.unauthorized) }}</td>
        <td class="px-3 text-right tabular-nums">{{ unauthorizedShare(withoutSpecialist.unauthorized, withoutSpecialist.installations) }}</td>
      </tr>
    </tbody>
  </table>
  <ChartTooltip :tooltip="tooltip" />
</template>
