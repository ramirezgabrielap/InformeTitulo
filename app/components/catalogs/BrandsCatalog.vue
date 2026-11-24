<script setup lang="ts">
import { Plus } from '@lucide/vue'
import type { BrandInput } from '#shared/schemas/brandSchema'
import type { BrandRow, LogoChange, SpecialistRow } from '#shared/types/catalogs'
import type { StatItem } from '../common/StatsStrip.vue'

const ADMINISTRATION_FILTER_OPTIONS = [
  { value: 'LICENSING', label: 'Administra Licen' },
  { value: 'EXTERNAL', label: 'Marca Externa' },
  { value: 'FREE', label: 'Gratuita' }
]
const WITHOUT_SPECIALIST = 'none'

const { data: indicators, refresh: refreshIndicators } = useFetch('/api/catalogs/brands/indicators')
const { data: brands, refresh: refreshBrands } = useFetch<BrandRow[]>('/api/catalogs/brands', { default: () => [] })
const { data: specialists, refresh: refreshSpecialists } = useFetch<SpecialistRow[]>(
  '/api/catalogs/specialists', { default: () => [] })

const { isFormOpen, isConfirmOpen, errorMessage, isWorking, openForm: showForm, runAction } = useFormActions(
  () => Promise.all([refreshBrands(), refreshIndicators()]))

const editingBrand = ref<BrandRow | null>(null)
const logoVersion = ref(Date.now())

const search = ref('')
const administrationFilter = ref('')
const specialistFilter = ref(useRoute().query.specialist === WITHOUT_SPECIALIST ? WITHOUT_SPECIALIST : '')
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

function openForm(brand: BrandRow | null) {
  editingBrand.value = brand
  refreshSpecialists()
  showForm()
}

function saveBrand(values: BrandInput, logo: LogoChange) {
  const brand = editingBrand.value
  const request = async () => {
    const { id } = brand
      ? await $fetch(`/api/catalogs/brands/${brand.id}`, { method: 'PUT', body: values })
      : await $fetch('/api/catalogs/brands', { method: 'POST', body: values })
    await saveLogo(id, logo)
  }
  runAction(request, 'Cambios guardados')
}

async function saveLogo(brandId: number, logo: LogoChange) {
  const url = `/api/catalogs/brands/${brandId}/logo`
  if (logo.file) {
    const body = new FormData()
    body.append('logo', logo.file)
    await $fetch(url, { method: 'PUT', body })
  } else if (logo.isRemoved) {
    await $fetch(url, { method: 'DELETE' })
  } else {
    return
  }
  logoVersion.value++
}

function deleteBrand() {
  const brand = editingBrand.value
  if (!brand) return
  const request = () => $fetch(`/api/catalogs/brands/${brand.id}`, { method: 'DELETE' })
  runAction(request, 'Marca eliminada')
}
</script>

<template>
  <div>
    <PageHeader title="Marcas">
      <template #actions>
        <Button @click="openForm(null)">
          <Plus /> Nueva marca
        </Button>
      </template>
    </PageHeader>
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
    <BrandsTable
      v-model:is-descending="isDescending"
      :brands="pageRows"
      :empty-message="emptyMessage"
      :logo-version="logoVersion"
      @edit="openForm"
    />
    <TablePagination v-model:page="page" v-model:page-size="pageSize" :total="filteredBrands.length" />

    <BrandFormDialog
      v-model:open="isFormOpen"
      :brand="editingBrand"
      :specialists="specialists"
      :logo-version="logoVersion"
      :error-message="errorMessage"
      :is-saving="isWorking"
      @submit="saveBrand"
      @delete="isConfirmOpen = true"
    />

    <ConfirmDialog
      v-model:open="isConfirmOpen"
      title="¿Eliminar la marca?"
      confirm-label="Eliminar"
      :is-working="isWorking"
      @confirm="deleteBrand"
    >
      Se eliminará <b class="font-semibold text-text">{{ editingBrand?.name }}</b>. Esta acción no se puede deshacer.
    </ConfirmDialog>
  </div>
</template>
