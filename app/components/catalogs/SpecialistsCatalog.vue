<script setup lang="ts">
import { Plus } from '@lucide/vue'
import type { SpecialistInput } from '#shared/schemas/specialistSchema'
import type { BrandOption, SpecialistRow } from '#shared/types/catalogs'
import type { StatItem } from '../common/StatsStrip.vue'

const BRAND_FILTER_OPTIONS = [
  { value: 'withBrands', label: 'Con marcas' },
  { value: 'withoutBrands', label: 'Sin marcas' }
]

const { data: indicators, refresh: refreshIndicators } = useFetch('/api/catalogs/specialists/indicators')
const { data: specialists, refresh: refreshSpecialists } = useFetch<SpecialistRow[]>('/api/catalogs/specialists', { default: () => [] })
const { data: brandOptions, refresh: refreshBrandOptions } = useFetch<BrandOption[]>('/api/catalogs/brands/assignable', { default: () => [] })

const { isFormOpen, isConfirmOpen, errorMessage, isWorking, openForm: showForm, runAction } = useFormActions(
  () => Promise.all([refreshSpecialists(), refreshIndicators()]))

const editingSpecialist = ref<SpecialistRow | null>(null)

const search = ref('')
const brandFilter = ref(useRoute().query.brands === 'withoutBrands' ? 'withoutBrands' : '')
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

function openForm(specialist: SpecialistRow | null) {
  editingSpecialist.value = specialist
  refreshBrandOptions()
  showForm()
}

function saveSpecialist(values: SpecialistInput) {
  const specialist = editingSpecialist.value
  const request = specialist
    ? () => $fetch(`/api/catalogs/specialists/${specialist.id}`, { method: 'PUT', body: values })
    : () => $fetch('/api/catalogs/specialists', { method: 'POST', body: values })
  runAction(request, 'Cambios guardados')
}

function deleteSpecialist() {
  const specialist = editingSpecialist.value
  if (!specialist) return
  const request = () => $fetch(`/api/catalogs/specialists/${specialist.id}`, { method: 'DELETE' })
  runAction(request, 'Especialista eliminado')
}
</script>

<template>
  <div>
    <PageHeader title="Especialistas">
      <template #actions>
        <Button @click="openForm(null)">
          <Plus /> Nuevo especialista
        </Button>
      </template>
    </PageHeader>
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
    <SpecialistsTable
      v-model:is-descending="isDescending"
      :specialists="pageRows"
      :empty-message="emptyMessage"
      @edit="openForm"
    />
    <TablePagination v-model:page="page" v-model:page-size="pageSize" :total="filteredSpecialists.length" />

    <SpecialistFormDialog
      v-model:open="isFormOpen"
      :specialist="editingSpecialist"
      :brand-options="brandOptions"
      :error-message="errorMessage"
      :is-saving="isWorking"
      @submit="saveSpecialist"
      @delete="isConfirmOpen = true"
    />

    <ConfirmDialog
      v-model:open="isConfirmOpen"
      title="¿Eliminar el especialista?"
      confirm-label="Eliminar"
      :is-working="isWorking"
      @confirm="deleteSpecialist"
    >
      Se eliminará <b class="font-semibold text-text">{{ editingSpecialist?.name }} {{ editingSpecialist?.lastName }}</b>. Esta acción no se puede deshacer.
    </ConfirmDialog>
  </div>
</template>
