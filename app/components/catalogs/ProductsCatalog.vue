<script setup lang="ts">
import { Plus } from '@lucide/vue'
import { refDebounced } from '@vueuse/core'
import type { ProductInput } from '#shared/schemas/productSchema'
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
const classificationFilter = ref(route.query.classification === 'pending' ? 'pending' : '')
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

const { data: indicators, refresh: refreshIndicators } = useFetch('/api/catalogs/products/indicators')
const { data: products, refresh: refreshProducts } = useFetch<{ rows: ProductRow[], total: number }>(
  '/api/catalogs/products', { query, default: () => ({ rows: [], total: 0 }) })
const { data: brands, refresh: refreshBrands } = useFetch<BrandRow[]>('/api/catalogs/brands', { default: () => [] })

const { isFormOpen, isConfirmOpen, errorMessage, isWorking, openForm: showForm, runAction } = useFormActions(
  () => Promise.all([refreshProducts(), refreshIndicators()]))

const editingProduct = ref<ProductRow | null>(null)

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
      detail: `de pago · ${formatPercent(values.paidInstallations, values.installations)}`
    }
  ]
})

const hasActiveFilters = computed(() => filters.some(filter => filter.value !== ''))

const emptyMessage = computed(() =>
  indicators.value?.products ? 'Ningún producto coincide con la búsqueda.' : 'Aún no hay productos.')

watch([debouncedSearch, ...filters, isDescending, pageSize], () => (page.value = 1))

function clearFilters() {
  for (const filter of filters) filter.value = ''
}

function openForm(product: ProductRow | null) {
  editingProduct.value = product
  refreshBrands()
  showForm()
}

function saveProduct(values: ProductInput) {
  const product = editingProduct.value
  const request = product
    ? () => $fetch(`/api/catalogs/products/${product.id}`, { method: 'PUT', body: values })
    : () => $fetch('/api/catalogs/products', { method: 'POST', body: values })
  runAction(request, 'Cambios guardados')
}

function deleteProduct() {
  const product = editingProduct.value
  if (!product) return
  const request = () => $fetch(`/api/catalogs/products/${product.id}`, { method: 'DELETE' })
  runAction(request, 'Producto eliminado')
}
</script>

<template>
  <div>
    <PageHeader title="Productos">
      <template #actions>
        <Button @click="openForm(null)">
          <Plus /> Nuevo producto
        </Button>
      </template>
    </PageHeader>
    <StatsStrip :items="stats" />
    <ListToolbar
      v-model:search="search"
      placeholder="Buscar por nombre o marca…"
      :match-count="products.total"
      :has-active-filters="hasActiveFilters"
      @clear-filters="clearFilters"
    >
      <FilterSelect v-model="classificationFilter" label="Clasificación" :options="CLASSIFICATION_OPTIONS" />
      <FilterSelect v-model="brandFilter" label="Marca" :options="brandOptions" />
      <FilterSelect v-model="paymentTypeFilter" label="Tipo de pago" :options="PAYMENT_TYPE_OPTIONS" />
      <FilterSelect v-model="authorizationFilter" label="Autorización" :options="AUTHORIZATION_OPTIONS" />
    </ListToolbar>
    <ProductsTable
      v-model:is-descending="isDescending"
      :products="products.rows"
      :empty-message="emptyMessage"
      @edit="openForm"
    />
    <TablePagination v-model:page="page" v-model:page-size="pageSize" :total="products.total" />

    <ProductFormDialog
      v-model:open="isFormOpen"
      :product="editingProduct"
      :brands="brands"
      :error-message="errorMessage"
      :is-saving="isWorking"
      @submit="saveProduct"
      @delete="isConfirmOpen = true"
    />

    <ConfirmDialog
      v-model:open="isConfirmOpen"
      title="¿Eliminar el producto?"
      confirm-label="Eliminar"
      :is-working="isWorking"
      @confirm="deleteProduct"
    >
      Se eliminará <b class="font-semibold text-text">{{ editingProduct?.name }}</b> junto con sus instalaciones en todas las cargas, y los indicadores de los meses anteriores se recalcularán sin él. Esta acción no se puede deshacer.
    </ConfirmDialog>
  </div>
</template>
