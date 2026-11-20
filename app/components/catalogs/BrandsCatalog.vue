<script setup lang="ts">
import type { BrandRow, SpecialistRow } from '#shared/types/catalogs'
import type { StatItem } from '../common/StatsStrip.vue'

const ADMINISTRATION_FILTER_OPTIONS = [
  { value: 'LICENSING', label: 'Administra Licen' },
  { value: 'EXTERNAL', label: 'Marca Externa' },
  { value: 'FREE', label: 'Gratuita' }
]
const WITHOUT_SPECIALIST = 'none'

const { data: indicators } = useFetch('/api/catalogs/brands/indicators')
const { data: brands } = useFetch<BrandRow[]>('/api/catalogs/brands', { default: () => [] })
const { data: specialists } = useFetch<SpecialistRow[]>('/api/catalogs/specialists', { default: () => [] })

const search = ref('')
const administrationFilter = ref('')
const specialistFilter = ref('')
const isDescending = ref(false)

const stats = computed<StatItem[]>(() => {
  const values = indicators.value
  if (!values) return []
  return [
    {
      label: 'Marcas registradas',
      value: formatNumber(values.brands),
      highlight: formatNumber(values.freeBrands),
      detail: 'gratuitas'
    },
    { label: 'Administra Licen', value: formatNumber(values.licensing) },
    { label: 'Marcas externas', value: formatNumber(values.external) },
    { label: 'Especialistas a cargo', value: formatNumber(values.specialistsInCharge) }
  ]
})

const specialistFilterOptions = computed(() => [
  { value: WITHOUT_SPECIALIST, label: 'Sin especialista' },
  ...specialists.value.map(specialist => ({
    value: String(specialist.id),
    label: `${specialist.name} ${specialist.lastName}`
  }))
])

const filteredBrands = computed(() => {
  const rows = brands.value.filter(brand =>
    matchesSearch(search.value, brand.name)
    && matchesAdministrationFilter(brand)
    && matchesSpecialistFilter(brand))
  return isDescending.value ? rows.reverse() : rows
})

const { page, pageSize, pageRows } = usePagination(filteredBrands)

const hasActiveFilters = computed(() => administrationFilter.value !== '' || specialistFilter.value !== '')

const emptyMessage = computed(() =>
  brands.value.length ? 'Ninguna marca coincide con la búsqueda.' : 'Aún no hay marcas.')

watch([search, administrationFilter, specialistFilter], () => (page.value = 1))

function matchesAdministrationFilter(brand: BrandRow) {
  if (administrationFilter.value === '') return true
  if (administrationFilter.value === 'FREE') return brand.isFree
  return !brand.isFree && brand.administration === administrationFilter.value
}

function matchesSpecialistFilter(brand: BrandRow) {
  if (specialistFilter.value === '') return true
  if (specialistFilter.value === WITHOUT_SPECIALIST) return !brand.isFree && !brand.specialist
  return String(brand.specialist?.id) === specialistFilter.value
}

function clearFilters() {
  administrationFilter.value = ''
  specialistFilter.value = ''
}
</script>

<template>
  <div>
    <PageHeader title="Marcas" />
    <StatsStrip :items="stats" />
    <ListToolbar
      v-model:search="search"
      placeholder="Buscar por nombre…"
      :match-count="filteredBrands.length"
      :has-active-filters="hasActiveFilters"
      @clear-filters="clearFilters"
    >
      <FilterSelect v-model="administrationFilter" label="Administración" :options="ADMINISTRATION_FILTER_OPTIONS" />
      <FilterSelect v-model="specialistFilter" label="Especialista" :options="specialistFilterOptions" />
    </ListToolbar>
    <BrandsTable v-model:is-descending="isDescending" :brands="pageRows" :empty-message="emptyMessage" />
    <TablePagination v-model:page="page" v-model:page-size="pageSize" :total="filteredBrands.length" />
  </div>
</template>
