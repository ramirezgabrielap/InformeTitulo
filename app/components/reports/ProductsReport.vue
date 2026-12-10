<script setup lang="ts">
import { Monitor, Package } from '@lucide/vue'
import { formatDataDate } from '#shared/utils/formatUploadNumber'
import type { StatItem } from '../common/StatsStrip.vue'

const { data: report } = useFetch('/api/reports/products')

const stats = computed<StatItem[]>(() => {
  const values = report.value
  if (!values) return []
  return [
    {
      label: 'Total productos',
      icon: Package,
      value: formatNumber(values.products.total),
      highlight: formatNumber(values.products.paid),
      detail: `de pago · ${formatPercent(values.products.paid, values.products.total)}`
    },
    {
      label: 'Instalaciones totales',
      icon: Monitor,
      value: formatNumber(values.installations.total),
      highlight: formatNumber(values.installations.paid),
      detail: `en productos de pago · ${formatPercent(values.installations.paid, values.installations.total)}`
    }
  ]
})
</script>

<template>
  <div>
    <PageHeader title="Productos">
      <template #actions>
        <ReportPeriod v-if="report" :latest-date="report.latestDate" :previous-date="report.previousDate" />
        <ExportMatrixButton v-if="report?.latestDate" :period="formatDataDate(report.latestDate)" />
        <ExportPdfButton v-if="report" report="products" :period="report.latestDate ? formatDataDate(report.latestDate) : undefined" />
      </template>
    </PageHeader>
    <StatsStrip :items="stats" is-large />
    <div v-if="report" class="flex flex-col gap-4 px-5 pt-3 pb-8">
      <ReportCard title="Top 15 productos de Pago">
        <TopPaidProductsChart :products="report.topPaidProducts" />
      </ReportCard>
      <ProductChangesSection :changes="report.changes" />
    </div>
  </div>
</template>
