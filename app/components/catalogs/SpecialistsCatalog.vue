<script setup lang="ts">
import type { SpecialistRow } from '#shared/types/catalogs'
import type { StatItem } from '../common/StatsStrip.vue'

const BRAND_FILTER_OPTIONS = [
  { value: 'withBrands', label: 'Con marcas' },
  { value: 'withoutBrands', label: 'Sin marcas' }
]

const { data: indicators } = useFetch('/api/catalogs/specialists/indicators')
const { data: specialists } = useFetch<SpecialistRow[]>('/api/catalogs/specialists', { default: () => [] })

const search = ref('')
const brandFilter = ref('')
const isDescending = ref(false)

const stats = computed<StatItem[]>(() => {
  const values = indicators.value
  if (!values) return []
  return [
    { label: 'Especialistas', value: formatNumber(values.specialists) },
    {
      label: 'Marcas asignadas',
      value: formatNumber(values.assignedBrands),
      detail: `De ${formatNumber(values.assignableBrands)} marcas no gratuitas`
    },
    { label: 'Promedio por especialista', value: formatNumber(values.brandsPerSpecialist, 1) },
    { label: 'Sin marcas', value: formatNumber(values.withoutBrands), isAlert: values.withoutBrands > 0 }
  ]
})

const filteredSpecialists = computed(() => {
  const rows = specialists.value.filter(specialist =>
    matchesSearch(search.value, `${specialist.name} ${specialist.lastName}`, specialist.email)
    && matchesBrandFilter(specialist))
  return isDescending.value ? rows.reverse() : rows
})

const { page, pageSize, pageRows } = usePagination(filteredSpecialists)

const emptyMessage = computed(() =>
  specialists.value.length ? 'Ningún especialista coincide con la búsqueda.' : 'Aún no hay especialistas.')

watch([search, brandFilter], () => (page.value = 1))

function matchesBrandFilter(specialist: SpecialistRow) {
  if (brandFilter.value === 'withBrands') return specialist.brands.length > 0
  if (brandFilter.value === 'withoutBrands') return specialist.brands.length === 0
  return true
}
</script>

<template>
  <div>
    <PageHeader title="Especialistas" />
    <StatsStrip :items="stats" />
    <ListToolbar
      v-model:search="search"
      placeholder="Buscar por nombre o correo…"
      :match-count="filteredSpecialists.length"
      :has-active-filters="brandFilter !== ''"
      @clear-filters="brandFilter = ''"
    >
      <FilterSelect v-model="brandFilter" label="Marcas asignadas" :options="BRAND_FILTER_OPTIONS" />
    </ListToolbar>
    <SpecialistsTable v-model:is-descending="isDescending" :specialists="pageRows" :empty-message="emptyMessage" />
    <TablePagination v-model:page="page" v-model:page-size="pageSize" :total="filteredSpecialists.length" />
  </div>
</template>
