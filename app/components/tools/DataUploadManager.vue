<script setup lang="ts">
import { Upload } from '@lucide/vue'
import type { LatestUploads, UploadDetail, UploadListRow } from '#shared/types/dataUploads'
import { formatDataDate, formatUploadNumber } from '#shared/utils/formatUploadNumber'

const STATUS_OPTIONS = toOptions(UPLOAD_STATUS_LABELS)

const { showToast } = useToast()

const statusFilter = ref('')
const monthFilter = ref('')
const page = ref(1)
const pageSize = ref(25)

const query = computed(() => ({
  page: page.value,
  pageSize: pageSize.value,
  status: statusFilter.value || undefined,
  month: monthFilter.value || undefined
}))

const { data: latest, refresh: refreshLatest } = useFetch<LatestUploads | null>('/api/tools/data-uploads/latest')
const { data: months, refresh: refreshMonths } = useFetch<string[]>('/api/tools/data-uploads/months', { default: () => [] })
const { data: uploads, refresh: refreshUploads } = useFetch<{ rows: UploadListRow[], total: number }>(
  '/api/tools/data-uploads', { query, default: () => ({ rows: [], total: 0 }) })

const monthOptions = computed(() => months.value.map(month => ({ value: month, label: capitalize(formatMonth(month)) })))
const hasActiveFilters = computed(() => statusFilter.value !== '' || monthFilter.value !== '')
const emptyMessage = computed(() =>
  hasActiveFilters.value ? 'Ninguna carga coincide con los filtros.' : 'Aún no hay cargas.')

watch([statusFilter, monthFilter, pageSize], () => (page.value = 1))

function refreshAll() {
  return Promise.all([refreshLatest(), refreshMonths(), refreshUploads()])
}

const isNewUploadOpen = ref(false)
const isSaving = ref(false)
const newUploadError = ref('')

function openNewUpload() {
  newUploadError.value = ''
  isNewUploadOpen.value = true
}

async function saveUpload(file: File) {
  isSaving.value = true
  newUploadError.value = ''
  const body = new FormData()
  body.append('file', file)
  try {
    const request = $fetch<{ id: number, status: 'SUCCEEDED' | 'FAILED' }>('/api/tools/data-uploads', { method: 'POST', body })
    const result = await request
    isNewUploadOpen.value = false
    await refreshAll()
    showToast(result.status === 'SUCCEEDED'
      ? `Carga ${formatUploadNumber(result.id)} realizada`
      : `La carga ${formatUploadNumber(result.id)} falló: revisa sus errores`)
  } catch (error) {
    newUploadError.value = getErrorMessage(error)
  } finally {
    isSaving.value = false
  }
}

const viewedUploadId = ref<number | null>(null)
const uploadToDelete = ref<UploadDetail | null>(null)
const { isFormOpen: isDetailOpen, isConfirmOpen, errorMessage: detailError, isWorking, openForm, runAction } = useFormActions(refreshAll)

function openDetail(id: number) {
  viewedUploadId.value = id
  openForm()
}

function askDelete(detail: UploadDetail) {
  uploadToDelete.value = detail
  isConfirmOpen.value = true
}

function deleteUpload() {
  const upload = uploadToDelete.value
  if (!upload) return
  const request = () => $fetch(`/api/tools/data-uploads/${upload.id}`, { method: 'DELETE' })
  runAction(request, 'Carga eliminada')
}
</script>

<template>
  <div>
    <PageHeader title="Carga de datos">
      <template #actions>
        <Button @click="openNewUpload">
          <Upload /> Nueva carga
        </Button>
      </template>
    </PageHeader>
    <LatestUploadCard :uploads="latest ?? null" @view="openDetail" />
    <ListToolbar title="Historial de cargas" :has-active-filters="hasActiveFilters" @clear-filters="statusFilter = ''; monthFilter = ''">
      <FilterSelect v-model="statusFilter" label="Estado" :options="STATUS_OPTIONS" />
      <FilterSelect v-model="monthFilter" label="Mes" :options="monthOptions" />
    </ListToolbar>
    <UploadsTable :uploads="uploads.rows" :empty-message="emptyMessage" @view="openDetail" />
    <TablePagination v-model:page="page" v-model:page-size="pageSize" :total="uploads.total" />

    <NewUploadDialog v-model:open="isNewUploadOpen" :error-message="newUploadError" :is-saving="isSaving" @submit="saveUpload" />

    <UploadDetailDialog v-model:open="isDetailOpen" :upload-id="viewedUploadId" :error-message="detailError" @delete="askDelete" />

    <ConfirmDialog
      v-model:open="isConfirmOpen"
      title="¿Eliminar la carga?"
      confirm-label="Eliminar"
      :is-working="isWorking"
      @confirm="deleteUpload"
    >
      <template v-if="uploadToDelete?.summary">
        Se eliminará la carga <b class="font-semibold text-text">{{ formatUploadNumber(uploadToDelete.id) }}</b>
        con datos del {{ formatDataDate(uploadToDelete.dataDate) }}, con
        <b class="font-semibold text-text">{{ formatNumber(uploadToDelete.summary.products) }} filas</b>
        ({{ formatNumber(uploadToDelete.summary.brands) }} marcas · {{ formatNumber(uploadToDelete.summary.installations) }} instalaciones).
        Los reportes se recalcularán sin esta carga. Esta acción no se puede deshacer.
      </template>
    </ConfirmDialog>
  </div>
</template>
