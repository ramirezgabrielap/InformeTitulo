<script setup lang="ts">
import { CirclePlus, Search, TriangleAlert } from '@lucide/vue'
import { refDebounced } from '@vueuse/core'
import { DialogDescription } from 'reka-ui'
import type { SnapshotRow, UploadDetail } from '#shared/types/dataUploads'
import { formatDataDate, formatUploadNumber } from '#shared/utils/formatUploadNumber'

const props = defineProps<{
  uploadId: number | null
  errorMessage: string
}>()

const emit = defineEmits<{ delete: [detail: UploadDetail] }>()
const isOpen = defineModel<boolean>('open', { required: true })

const search = ref('')
const debouncedSearch = refDebounced(search, 300)
const page = ref(1)
const pageSize = ref(20)

const detailUrl = computed(() => `/api/tools/data-uploads/${props.uploadId}`)
const { data: detail, refresh: refreshDetail } = useFetch<UploadDetail>(detailUrl, { immediate: false, watch: false })
const snapshotQuery = computed(() => ({ page: page.value, search: debouncedSearch.value || undefined }))
const { data: snapshot, refresh: refreshSnapshot } = useFetch<{ rows: SnapshotRow[], total: number, pageSize: number }>(
  () => `${detailUrl.value}/installations`,
  { query: snapshotQuery, immediate: false, watch: false, default: () => ({ rows: [], total: 0, pageSize: 20 }) })

const subtitle = computed(() => {
  const upload = detail.value
  if (!upload) return ''
  return `Datos del ${formatDataDate(upload.dataDate)} · ${upload.userName} · cargada el ${formatDateTime(upload.uploadedAt)}`
})

watch(isOpen, async (open) => {
  if (!open || !props.uploadId) return
  search.value = ''
  page.value = 1
  detail.value = undefined
  await Promise.all([refreshDetail(), refreshSnapshot()])
})

watch(debouncedSearch, () => {
  page.value = 1
})

watch(snapshotQuery, () => {
  if (isOpen.value) refreshSnapshot()
})
</script>

<template>
  <Dialog v-model:open="isOpen">
    <DialogContent class="w-[780px]">
      <div class="pt-[18px] pr-12 pl-5">
        <DialogTitle>Carga {{ uploadId ? formatUploadNumber(uploadId) : '' }}</DialogTitle>
        <DialogDescription class="mt-px text-xs text-text-3">{{ subtitle }}</DialogDescription>
      </div>

      <div v-if="detail" class="overflow-y-auto px-5 pt-4 pb-1.5">
        <AlertMessage v-if="errorMessage" variant="error" class="mb-4">{{ errorMessage }}</AlertMessage>

        <template v-if="detail.status === 'FAILED'">
          <div class="mb-3.5 flex items-start gap-[9px] rounded-sm bg-[#FEF1E7] px-3 py-[9px] text-[12.5px] text-danger">
            <TriangleAlert class="mt-px size-[15px] flex-none stroke-[1.8] text-orange" />
            <div>
              <b class="font-semibold">La carga falló.</b>
              El archivo tenía {{ detail.errors.length }} {{ detail.errors.length === 1 ? 'error' : 'errores' }}; no se importó ningún dato.
            </div>
          </div>
          <table class="mb-2 w-full border-separate border-spacing-0 overflow-hidden rounded-lg border border-line text-left">
            <thead>
              <tr class="h-[34px] text-xs text-text-3">
                <th class="w-[90px] border-b border-line pl-3.5 font-medium">Fila</th>
                <th class="w-[140px] border-b border-line font-medium">Columna</th>
                <th class="border-b border-line font-medium">Problema</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(error, index) in detail.errors" :key="index" class="h-9">
                <td class="border-b border-line-soft pl-3.5 font-mono">{{ error.row }}</td>
                <td class="border-b border-line-soft">{{ error.column }}</td>
                <td class="border-b border-line-soft">{{ error.problem }}</td>
              </tr>
            </tbody>
          </table>
        </template>

        <template v-else-if="detail.summary">
          <dl class="grid grid-cols-[1.4fr_repeat(4,1fr)] rounded-lg border border-line">
            <div class="px-3.5 pt-2.5 pb-3">
              <dt class="text-xs font-medium text-text-3">Estado</dt>
              <dd class="mt-1.5"><UploadStatusBadge :status="detail.status" /></dd>
            </div>
            <div class="border-l border-line px-3.5 pt-2.5 pb-3">
              <dt class="text-xs font-medium text-text-3">Productos</dt>
              <dd class="mt-1.5 text-[13px] font-medium tabular-nums">{{ formatNumber(detail.summary.products) }}</dd>
            </div>
            <div class="border-l border-line px-3.5 pt-2.5 pb-3">
              <dt class="text-xs font-medium text-text-3">Marcas</dt>
              <dd class="mt-1.5 text-[13px] font-medium tabular-nums">{{ formatNumber(detail.summary.brands) }}</dd>
            </div>
            <div class="border-l border-line px-3.5 pt-2.5 pb-3">
              <dt class="text-xs font-medium text-text-3">Instalaciones</dt>
              <dd class="mt-1.5 text-[13px] font-medium tabular-nums">{{ formatNumber(detail.summary.installations) }}</dd>
            </div>
            <div class="border-l border-line px-3.5 pt-2.5 pb-3">
              <dt class="text-xs font-medium text-text-3">Nuevos / ausentes</dt>
              <dd class="mt-1.5 text-[13px] font-medium tabular-nums" :class="{ 'text-danger': detail.summary.newProducts }">
                {{ formatNumber(detail.summary.newProducts) }} / {{ formatNumber(detail.summary.missingProducts) }}
              </dd>
            </div>
          </dl>

          <div class="mt-3.5 mb-2 flex items-center">
            <div class="relative w-60">
              <Search class="pointer-events-none absolute top-1/2 left-[9px] size-3.5 -translate-y-1/2 stroke-[1.8] text-text-3" />
              <input
                v-model="search"
                type="search"
                placeholder="Buscar producto o marca…"
                aria-label="Buscar producto o marca"
                class="h-7 w-full rounded-sm border border-transparent bg-[#F4F4F5] pr-2.5 pl-[29px] text-[13px] outline-none placeholder:text-text-3 focus:border-blue focus:bg-surface focus:ring-3 focus:ring-blue/15"
              >
            </div>
            <span class="flex-1" />
            <span class="flex items-center gap-1 text-xs text-text-3">
              <CirclePlus class="size-3.5 text-blue" /> Creado por esta carga
            </span>
          </div>

          <table class="w-full border-separate border-spacing-0 overflow-hidden rounded-lg border border-line text-left">
            <thead>
              <tr class="h-[34px] text-xs text-text-3">
                <th class="border-b border-line pl-3.5 font-medium">Producto</th>
                <th class="w-[220px] border-b border-line font-medium">Marca</th>
                <th class="w-[110px] border-b border-line pr-3.5 text-right font-medium">Instalaciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="snapshot.rows.length === 0">
                <td colspan="3" class="h-16 text-center text-text-3">Ningún producto coincide con la búsqueda.</td>
              </tr>
              <tr v-for="row in snapshot.rows" :key="row.productId" class="h-9">
                <td class="border-b border-line-soft pl-3.5 font-medium">
                  <span class="inline-flex items-center gap-1.5">
                    {{ row.product }}
                    <CirclePlus v-if="row.isNewProduct" class="size-3.5 text-blue" aria-label="Producto creado por esta carga" />
                  </span>
                </td>
                <td class="border-b border-line-soft">
                  <span class="inline-flex items-center gap-1.5">
                    {{ row.brand }}
                    <CirclePlus v-if="row.isNewBrand" class="size-3.5 text-blue" aria-label="Marca creada por esta carga" />
                  </span>
                </td>
                <td class="border-b border-line-soft pr-3.5 text-right tabular-nums">{{ formatNumber(row.installations) }}</td>
              </tr>
            </tbody>
          </table>
          <TablePagination v-model:page="page" v-model:page-size="pageSize" :total="snapshot.total" is-page-size-fixed class="border-t-0 px-0.5" />
        </template>
      </div>

      <div class="mt-2.5 flex items-center gap-2 border-t border-line bg-[#FAFAFB] py-3 pr-4 pl-5">
        <Button v-if="detail?.status === 'SUCCEEDED'" variant="ghost" class="text-danger hover:bg-[#FEF1E7] hover:text-danger" @click="emit('delete', detail)">
          Eliminar
        </Button>
        <span class="flex-1" />
        <Button variant="outline" @click="isOpen = false">Cerrar</Button>
      </div>
    </DialogContent>
  </Dialog>
</template>
