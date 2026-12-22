<script setup lang="ts">
import { Monitor, Tag, TriangleAlert, UserX } from '@lucide/vue'
import { formatDataDate } from '#shared/utils/formatUploadNumber'
import type { StatItem } from '../common/StatsStrip.vue'

const { data: report, status } = useFetch('/api/reports/management')

const isEmpty = computed(() => status.value === 'success' && !report.value)

const stats = computed<StatItem[]>(() => {
  const indicators = report.value?.indicators
  if (!indicators) return []
  return [
    {
      label: 'Marcas no gratuitas',
      icon: Tag,
      value: formatNumber(indicators.brands),
      highlight: formatNumber(indicators.licensingBrands),
      detail: `Administra Licen (${formatPercent(indicators.licensingBrands, indicators.brands)}) · ${formatNumber(indicators.externalBrands)} Marca Externa (${formatPercent(indicators.externalBrands, indicators.brands)})`
    },
    {
      label: 'Instalaciones Pago en marcas externas',
      icon: Monitor,
      value: formatNumber(indicators.externalInstallations),
      lead: `${formatPercent(indicators.externalInstallations, indicators.paidInstallations)} de`,
      highlight: formatNumber(indicators.paidInstallations),
      detail: 'instalaciones de Pago'
    },
    {
      label: 'No autorizadas en marcas externas',
      icon: TriangleAlert,
      value: formatNumber(indicators.externalUnauthorized),
      lead: `${formatPercent(indicators.externalUnauthorized, indicators.unauthorized)} de`,
      highlight: formatNumber(indicators.unauthorized),
      detail: 'no autorizadas'
    },
    {
      label: 'Marcas externas sin especialista',
      icon: UserX,
      value: formatNumber(indicators.externalWithoutSpecialist),
      isAlert: indicators.externalWithoutSpecialist > 0,
      lead: `De ${formatNumber(indicators.externalBrands)} externas · ${formatPercent(indicators.externalWithoutSpecialist, indicators.externalBrands)} ·`,
      highlight: formatNumber(indicators.externalWithoutSpecialistUnauthorized),
      detail: 'no autorizadas'
    }
  ]
})
</script>

<template>
  <div>
    <PageHeader title="Gestión">
      <template #actions>
        <div v-if="report" class="flex items-center gap-2.5 text-xs text-text-3">
          <span>Última carga <b class="font-medium text-text-2">{{ formatDataDate(report.latestDate) }}</b></span>
          <span class="size-[3px] rounded-full bg-[#C9C9CF]" />
          <span v-if="report.previousMonth">Variación vs. cierre de <b class="font-medium text-text-2">{{ formatMonth(report.previousMonth) }}</b></span>
          <span v-else>Sin cierre del mes anterior para comparar</span>
        </div>
        <ExportPdfButton v-if="report" report="management" :period="formatDataDate(report.latestDate)" />
      </template>
    </PageHeader>

    <p v-if="isEmpty" class="px-5 py-16 text-center text-text-3">
      Aún no hay cargas. Sube una carga en Carga de datos para armar el reporte.
    </p>

    <template v-else-if="report">
      <StatsStrip :items="stats" />
      <div class="flex flex-col gap-4 px-5 pt-3 pb-8">
        <ReportCard title="Detalle por especialista" has-table>
          <template #caption>
            <span class="flex items-center gap-3.5 text-xs text-text-3">
              <span class="flex items-center gap-1.5"><i class="size-2 rounded-sm bg-[#1376B8]" />Administra Licen</span>
              <span class="flex items-center gap-1.5"><i class="size-2 rounded-sm bg-[#9AA6B2]" />Marca Externa</span>
              <span class="flex items-center gap-1.5"><i class="size-2 rounded-sm bg-[#4B5563]" />Pendiente de clasificación</span>
            </span>
          </template>
          <ManagementSpecialistTable :specialists="report.specialists" :without-specialist="report.withoutSpecialist" />
        </ReportCard>

        <ReportCard title="Marcas externas (ADAs)" has-table>
          <ManagementExternalBrandsTable :brands="report.externalBrands" :has-previous="Boolean(report.previousMonth)" />
        </ReportCard>

        <h2 class="mt-2 text-[13px] font-semibold">Brechas de gestión</h2>
        <ManagementGaps
          :without-specialist="report.gaps.withoutSpecialist"
          :without-specialist-total="report.indicators.externalWithoutSpecialist"
          :new-without-specialist="report.gaps.newWithoutSpecialist"
          :specialists-without-brands="report.gaps.specialistsWithoutBrands"
        />
      </div>
    </template>
  </div>
</template>
