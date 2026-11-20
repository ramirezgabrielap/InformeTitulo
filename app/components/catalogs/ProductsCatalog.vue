<script setup lang="ts">
import { refDebounced } from '@vueuse/core'
import type { BrandRow, ProductRow } from '#shared/types/catalogs'
import type { StatItem } from '../common/StatsStrip.vue'

const CLASSIFICATION_OPTIONS = [
  { value: 'classified', label: 'Clasificado' },
  { value: 'pending', label: 'Pendiente de clasificación' }
]
const PAYMENT_TYPE_OPTIONS = toOptions(PAYMENT_TYPE_LABELS)
const AUTHORIZATION_OPTIONS = toOptions(AUTHORIZATION_LABELS)

const route = useRoute()

const search = ref('')
const debouncedSearch = refDebounced(search, 300)
const brandFilter = ref(typeof route.query.brand === 'string' ? route.query.brand : '')
const paymentTypeFilter = ref('')
const authorizationFilter = ref('')
const classificationFilter = ref('')
const isDescending = ref(false)
const page = ref(1)
const pageSize = ref(25)

const filters = [brandFilter, paymentTypeFilter, authorizationFilter, classificationFilter]

const query = computed(() => ({
  page: page.value,
  pageSize: pageSize.value,
  search: debouncedSearch.value || undefined,
  brandId: brandFilter.value || undefined,
  paymentType: paymentTypeFilter.value || undefined,
  authorization: authorizationFilter.value || undefined,
  classification: classificationFilter.value || undefined,
  isDescending: isDescending.value
}))

const { data: indicators } = useFetch('/api/catalogs/products/indicators')
const { data: products } = useFetch<{ rows: ProductRow[], total: number }>('/api/catalogs/products', {
  query,
  default: () => ({ rows: [], total: 0 })
})
const { data: brands } = useFetch<BrandRow[]>('/api/catalogs/brands', { default: () => [] })

const brandOptions = computed(() => brands.value.map(brand => ({ value: String(brand.id), label: brand.name })))

const stats = computed<StatItem[]>(() => {
  const values = indicators.value
  if (!values) return []
  return [
    {
      label: 'Productos en catálogo',
      value: formatNumber(values.products),
      highlight: formatNumber(values.paid),
      detail: `de pago · ${formatPercent(values.paid, values.products)}`
    },
    {
      label: 'Autorizados',
      value: formatNumber(values.authorized),
      highlight: formatPercent(values.authorized, values.products),
      detail: 'del catálogo'
    },
    {
      label: 'No autorizados',
      value: formatNumber(values.unauthorized),
      highlight: formatPercent(values.unauthorized, values.products),
      detail: 'requiere remediación',
      isAlert: values.unauthorized > 0
    },
    {
      label: 'Instalaciones totales',
      value: formatNumber(values.installations),
      highlight: formatNumber(values.paidInstallations),
      detail: `en productos de pago · ${formatPercent(values.paidInstallations, values.installations)}`
    }
  ]
})

const hasActiveFilters = computed(() => filters.some(filter => filter.value !== ''))

const emptyMessage = computed(() =>
  indicators.value?.products ? 'Ningún producto coincide con la búsqueda.' : 'Aún no hay productos.')

watch([debouncedSearch, ...filters, isDescending, pageSize], () => (page.value = 1))

function formatPercent(part: number, total: number) {
  return `${formatNumber(total ? (part / total) * 100 : 0, 1)} %`
}

function clearFilters() {
  for (const filter of filters) filter.value = ''
}
</script>

<template>
  <div>
    <PageHeader title="Productos" />
    <StatsStrip :items="stats" />
    <ListToolbar
      v-model:search="search"
      placeholder="Buscar por nombre o marca…"
      :match-count="products.total"
      :has-active-filters="hasActiveFilters"
      @clear-filters="clearFilters"
    >
      <FilterSelect v-model="brandFilter" label="Marca" :options="brandOptions" />
      <FilterSelect v-model="paymentTypeFilter" label="Tipo de pago" :options="PAYMENT_TYPE_OPTIONS" />
      <FilterSelect v-model="authorizationFilter" label="Autorización" :options="AUTHORIZATION_OPTIONS" />
      <FilterSelect v-model="classificationFilter" label="Clasificación" :options="CLASSIFICATION_OPTIONS" />
    </ListToolbar>
    <ProductsTable v-model:is-descending="isDescending" :products="products.rows" :empty-message="emptyMessage" />
    <TablePagination v-model:page="page" v-model:page-size="pageSize" :total="products.total" />
  </div>
</template>
