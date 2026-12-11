<script setup lang="ts">
import { formatDataDate } from '#shared/utils/formatUploadNumber'
import { TagX, User } from '@lucide/vue'
import type { StatItem } from '../common/StatsStrip.vue'

const { data: report } = useFetch('/api/reports/specialists')

const stats = computed<StatItem[]>(() => {
  const values = report.value
  if (!values) return []
  return [
    { label: 'Especialistas registrados', icon: User, value: formatNumber(values.specialists.length) },
    {
      label: 'Especialistas sin marcas asociadas',
      icon: TagX,
      value: formatNumber(values.withoutBrands),
      isAlert: values.withoutBrands > 0
    }
  ]
})
</script>

<template>
  <div>
    <PageHeader title="Especialistas">
      <template #actions>
        <ReportPeriod v-if="report" :latest-date="report.latestDate" />
        <ExportPdfButton v-if="report" report="specialists" :period="report.latestDate ? formatDataDate(report.latestDate) : undefined" />
      </template>
    </PageHeader>
    <StatsStrip :items="stats" is-large />
    <div v-if="report" class="flex flex-col gap-4 px-5 pt-3 pb-8">
      <p v-if="report.specialists.length === 0" class="py-10 text-center text-text-3">Aún no hay especialistas.</p>
      <template v-else>
        <ReportCard title="Carga por especialista">
          <SpecialistLoadChart
            :specialists="report.specialists"
            :without-specialist="report.withoutSpecialist"
            :total-brands="report.totalBrands"
            :total-paid-installations="report.totalPaidInstallations"
          />
        </ReportCard>
        <ReportCard title="Detalle de especialistas" has-table>
          <SpecialistsDetailTable :specialists="report.specialists" />
        </ReportCard>
      </template>
    </div>
  </div>
</template>
