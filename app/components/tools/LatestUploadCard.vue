<script setup lang="ts">
import { TriangleAlert } from '@lucide/vue'
import type { LatestUpload } from '#shared/types/dataUploads'
import { formatDataDate, formatUploadNumber } from '#shared/utils/formatUploadNumber'

defineProps<{
  upload: LatestUpload | null
}>()

const emit = defineEmits<{ view: [id: number] }>()
</script>

<template>
  <div class="px-5 pt-5 pb-1">
    <div v-if="!upload" class="rounded-lg border border-line px-[18px] py-4 text-text-3">
      Aún no hay cargas. Usa <b class="font-medium text-text-2">Nueva carga</b> para subir el primer archivo de SCCM.
    </div>
    <div v-else class="grid grid-cols-[240px_minmax(0,1fr)] rounded-lg border border-line">
      <div class="border-r border-line px-[18px] pt-3.5 pb-4">
        <div class="text-xs font-medium text-text-3">Última carga</div>
        <div class="mt-0.5 text-[22px] leading-tight font-semibold tracking-[-0.5px] tabular-nums">
          {{ formatDataDate(upload.dataDate) }}
        </div>
        <div class="mt-2 flex items-center gap-2 text-xs">
          <UploadStatusBadge :status="upload.status" />
          <span class="font-mono text-text-3">{{ formatUploadNumber(upload.id) }}</span>
        </div>
      </div>

      <div v-if="upload.status === 'FAILED'" class="flex min-w-0 flex-col justify-center">
        <div class="mx-[18px] mt-3.5 flex items-start gap-[9px] rounded-sm bg-[#FEF1E7] px-3 py-[9px] text-[12.5px] text-danger">
          <TriangleAlert class="mt-px size-[15px] flex-none stroke-[1.8] text-orange" />
          <div>
            <b class="font-semibold">La carga falló.</b>
            {{ upload.errorCount }} {{ upload.errorCount === 1 ? 'error' : 'errores' }}<template v-if="upload.firstError">;
              el primero, en la fila {{ upload.firstError.row }} ({{ upload.firstError.column }}): {{ upload.firstError.problem }}</template>
          </div>
        </div>
        <div class="px-[18px] pt-2.5 pb-3.5 text-[12.5px] text-text-2">
          <template v-if="upload.lastSucceeded">
            Los reportes siguen usando la última carga exitosa:
            <b class="font-semibold text-text">{{ formatUploadNumber(upload.lastSucceeded.id) }}</b>
            del <b class="font-semibold text-text">{{ formatDataDate(upload.lastSucceeded.dataDate) }}</b>.
          </template>
          <template v-else>Todavía no hay una carga exitosa para los reportes.</template>
          <button type="button" class="ml-1.5 text-blue hover:underline" @click="emit('view', upload.id)">Ver errores</button>
        </div>
      </div>

      <dl v-else class="grid grid-cols-3">
        <div class="px-[18px] pt-3.5 pb-4">
          <dt class="text-xs font-medium text-text-3">Cargada por</dt>
          <dd class="mt-1.5 truncate text-[13px] font-medium">{{ upload.userName }}</dd>
        </div>
        <div class="border-l border-line px-[18px] pt-3.5 pb-4">
          <dt class="text-xs font-medium text-text-3">Filas importadas</dt>
          <dd class="mt-1.5 text-[13px] font-medium tabular-nums">{{ formatNumber(upload.rows ?? 0) }}</dd>
        </div>
        <div class="border-l border-line px-[18px] pt-3.5 pb-4">
          <dt class="text-xs font-medium text-text-3">Productos nuevos</dt>
          <dd class="mt-1.5 text-[13px] font-medium tabular-nums" :class="{ 'text-danger': upload.pendingNewProducts }">
            {{ upload.pendingNewProducts ? `${formatNumber(upload.pendingNewProducts)} por clasificar` : '0' }}
          </dd>
        </div>
      </dl>
    </div>
  </div>
</template>
