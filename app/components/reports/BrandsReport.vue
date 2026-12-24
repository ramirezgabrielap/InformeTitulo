<script setup lang="ts">
import { formatDataDate } from '#shared/utils/formatUploadNumber'
import { Tag, UserX } from '@lucide/vue'
import type { StatItem } from '../common/StatsStrip.vue'

const { data: report } = useFetch('/api/reports/brands')

const stats = computed<StatItem[]>(() => {
  const values = report.value
  if (!values) return []
  const managedBrands = values.licensing + values.external
  return [
    {
      label: 'Marcas registradas',
      icon: Tag,
      value: formatNumber(values.brands),
      highlight: formatNumber(values.licensing),
      detail: 'administradas por Licenciamiento'
    },
    {
      label: 'Marcas sin especialista',
      icon: UserX,
      value: formatNumber(values.withoutSpecialist),
      lead: 'De',
      highlight: formatNumber(managedBrands),
      detail: `marcas no gratuitas · ${formatPercent(values.withoutSpecialist, managedBrands)}`,
      note: { highlight: formatNumber(values.paidWithoutSpecialist), detail: 'con productos de Pago' },
      isAlert: values.withoutSpecialist > 0
    }
  ]
})
</script>

<template>
  <div>
    <PageHeader title="Marcas">
      <template #actions>
        <ReportPeriod v-if="report" :latest-date="report.latestDate" />
        <ExportPdfButton v-if="report" report="brands" :period="report.latestDate ? formatDataDate(report.latestDate) : undefined" />
      </template>
    </PageHeader>
    <StatsStrip :items="stats" is-large />
    <div v-if="report" class="grid grid-cols-[minmax(0,.85fr)_minmax(0,1.4fr)] items-start gap-4 px-5 pt-3 pb-8 max-lg:grid-cols-1">
      <ReportCard title="Administración de marcas">
        <BrandAdministrationChart :licensing="report.licensing" :external="report.external" :free="report.free" />
      </ReportCard>
      <ReportCard title="Top 10 marcas de Pago" has-table>
        <TopPaidBrandsTable :brands="report.topPaidBrands" />
      </ReportCard>
    </div>
  </div>
</template>
