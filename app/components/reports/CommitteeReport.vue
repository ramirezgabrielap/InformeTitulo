<script setup lang="ts">
import { TriangleAlert } from '@lucide/vue'
import { formatDataDate } from '#shared/utils/formatUploadNumber'
import type { ProductChangeGroup } from '#shared/types/reports'
import type { CommitteeRankingRow } from './CommitteeRankingTable.vue'

const routeMonth = useRoute().query.month
const selectedMonth = ref(typeof routeMonth === 'string' ? routeMonth : undefined)

const { data: months } = useFetch('/api/reports/committee/months')
const { data: report, status } = useFetch('/api/reports/committee', { query: { month: selectedMonth } })

const isEmpty = computed(() => status.value === 'success' && !report.value)

const pickerMonth = computed({
  get: () => selectedMonth.value ?? report.value?.month ?? '',
  set: (month: string) => { selectedMonth.value = month }
})

const hasPrevious = computed(() => Boolean(report.value?.previousDataDate))
const lastPoint = computed(() => report.value?.evolution.at(-1))

const brandRows = computed<CommitteeRankingRow[]>(() => (report.value?.topBrands ?? []).map(brand => ({
  ...brand,
  detail: `${formatNumber(brand.unauthorizedProducts)} ${brand.unauthorizedProducts === 1 ? 'producto' : 'productos'}`
})))

const productRows = computed<CommitteeRankingRow[]>(() => (report.value?.topProducts ?? []).map(product => ({
  ...product,
  detail: product.brand
})))

const newProducts = computed<ProductChangeGroup | null>(() => {
  const group = report.value?.movements?.newProducts
  if (!group) return null
  return { rows: group.rows.map(row => ({ name: row.name, brand: row.brand, previous: 0, current: row.installations })), total: group.total }
})
</script>

<template>
  <div>
    <PageHeader title="Comité">
      <template #badge>
        <span v-if="report?.isPreliminary" class="inline-flex items-center gap-1.5 rounded-full bg-[#FEF1E7] py-0.5 pr-2 pl-[7px] text-[11.5px] font-medium text-danger">
          <span class="size-1.5 rounded-full bg-orange" />
          Preliminar
        </span>
      </template>
      <template #actions>
        <CommitteeMonthPicker class="print-hidden" v-if="months?.length && report" v-model="pickerMonth" :months="months" />
        <ExportPdfButton v-if="report" report="committee" :month="report.month" :period="formatMonth(report.month)" />
      </template>
    </PageHeader>

    <template v-if="report">
      <div class="flex flex-wrap items-center gap-2.5 px-5 pt-4 text-xs text-text-3">
        <span>Cierre de <b class="font-medium text-text-2">{{ formatMonth(report.month) }}</b></span>
        <span class="size-[3px] rounded-full bg-[#C9C9CF]" />
        <span>
          Comparado con <b class="font-medium text-text-2">{{ formatMonth(report.previousMonth) }}</b>
          <template v-if="!hasPrevious"> (sin cargas)</template>
        </span>
        <span class="size-[3px] rounded-full bg-[#C9C9CF]" />
        <span>Última carga del mes <b class="font-medium text-text-2">{{ formatDataDate(report.dataDate) }}</b></span>
      </div>
      <p v-if="report.isPreliminary" class="mx-5 mt-3 rounded-md bg-[#FEF1E7] px-3 py-2 text-[12.5px] text-danger">
        El mes aún no termina: estas cifras usan la última carga disponible y pueden cambiar hasta el cierre.
      </p>

      <CommitteeIndicators :indicators="report.indicators" :previous-month="report.previousMonth" />

      <p v-if="report.pending?.products" class="flex items-center gap-2 px-5 pt-2 text-[12.5px] text-text-2">
        <TriangleAlert class="size-3.5 shrink-0 text-orange" />
        <span>
          <b class="font-semibold text-text">{{ formatNumber(report.pending.products) }} {{ report.pending.products === 1 ? 'producto' : 'productos' }}</b>
          ({{ formatNumber(report.pending.installations) }} instalaciones) {{ report.pending.products === 1 ? 'sigue pendiente' : 'siguen pendientes' }} de clasificación y no forman parte del indicador.
        </span>
      </p>

      <div class="flex flex-col gap-4 px-5 pt-3 pb-8">
        <div class="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] items-start gap-4 max-lg:grid-cols-1">
          <ReportCard title="Evolución del % de Pago no autorizado">
            <template #caption>
              <div v-if="lastPoint?.percent != null" class="text-right leading-tight">
                <b class="block text-xl font-semibold text-danger tabular-nums">{{ formatNumber(lastPoint.percent, 1) }} %</b>
                <span class="text-xs text-text-3">{{ formatShortMonth(lastPoint.month) }}</span>
              </div>
            </template>
            <CommitteeEvolutionChart :points="report.evolution" />
          </ReportCard>
          <ReportCard title="Contexto por tipo de pago">
            <PaymentTypeContext :payment-types="report.paymentTypes" />
          </ReportCard>
        </div>

        <div class="grid grid-cols-2 items-start gap-4 max-xl:grid-cols-1">
          <ReportCard title="Top 10 marcas · Pago no autorizado" :caption="`de ${formatNumber(report.indicators.brandsWithUnauthorized.current)}`" has-table>
            <CommitteeRankingTable label="Marca" :rows="brandRows" :has-previous="hasPrevious" />
          </ReportCard>
          <ReportCard title="Top 10 productos · Pago no autorizado" :caption="`de ${formatNumber(report.unauthorizedProducts)}`" has-table>
            <CommitteeRankingTable label="Producto" :rows="productRows" :has-previous="hasPrevious" />
          </ReportCard>
        </div>

        <h2 class="mt-2 text-[13px] font-semibold">
          Movimientos del mes · Pago no autorizado
        </h2>
        <div class="grid grid-cols-3 items-start gap-4 max-lg:grid-cols-1">
          <ProductChangesCard kind="increase" title="Mayores alzas" :group="report.movements?.increases ?? null" is-top-caption />
          <ProductChangesCard kind="decrease" title="Mayores bajas" :group="report.movements?.decreases ?? null" is-top-caption />
          <ProductChangesCard kind="new" title="Nuevos este mes" :group="newProducts" is-top-caption />
        </div>
      </div>
    </template>
    <p v-else-if="isEmpty" class="px-5 pt-6 text-[13px] text-text-3">
      Aún no hay cierres. Sube una carga en Carga de datos para armar el reporte.
    </p>
  </div>
</template>
