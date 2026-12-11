<script setup lang="ts">
const SECTION_OPTIONS = toOptions(AUDIT_SECTION_LABELS)

const fromFilter = ref('')
const toFilter = ref('')
const sectionFilter = ref('')
const page = ref(1)
const pageSize = ref(25)

const query = computed(() => ({
  page: page.value,
  pageSize: pageSize.value,
  from: fromFilter.value || undefined,
  to: toFilter.value || undefined,
  section: sectionFilter.value || undefined
}))

const { data: auditLog } = useFetch('/api/tools/audit-log', { query, default: () => ({ rows: [], total: 0 }) })

const hasActiveFilters = computed(() => fromFilter.value !== '' || toFilter.value !== '' || sectionFilter.value !== '')
const emptyMessage = computed(() =>
  hasActiveFilters.value ? 'Ninguna acción coincide con los filtros.' : 'Aún no hay acciones registradas.')

watch([fromFilter, toFilter, sectionFilter, pageSize], () => (page.value = 1))

function clearFilters() {
  fromFilter.value = ''
  toFilter.value = ''
  sectionFilter.value = ''
}
</script>

<template>
  <div>
    <PageHeader title="Bitácora" />
    <ListToolbar title="Registro de acciones" :has-active-filters="hasActiveFilters" @clear-filters="clearFilters">
      <DateFilter v-model="fromFilter" label="Desde" :max="toFilter || undefined" />
      <DateFilter v-model="toFilter" label="Hasta" :min="fromFilter || undefined" />
      <FilterSelect v-model="sectionFilter" label="Sección" :options="SECTION_OPTIONS" />
      <template #end>
        <span class="text-xs text-text-3">Solo lectura: la bitácora no se puede modificar</span>
      </template>
    </ListToolbar>
    <AuditLogTable :entries="auditLog.rows" :empty-message="emptyMessage" />
    <TablePagination v-model:page="page" v-model:page-size="pageSize" :total="auditLog.total" />
  </div>
</template>
