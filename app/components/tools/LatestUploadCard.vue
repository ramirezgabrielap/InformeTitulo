<script setup lang="ts">
import { Check, TriangleAlert } from '@lucide/vue'
import type { LatestUploads } from '#shared/types/dataUploads'
import { formatDataDate, formatUploadNumber } from '#shared/utils/formatUploadNumber'

defineProps<{
  uploads: LatestUploads | null
}>()

const emit = defineEmits<{ view: [id: number] }>()

function formatPending(count: number) {
  return count ? `${formatNumber(count)} por clasificar` : '0'
}
</script>

<template>
  <div class="px-5 pt-5 pb-1">
    <div v-if="!uploads" class="rounded-lg border border-line px-[18px] py-4 text-text-3">
      Aún no hay cargas. Usa <b class="font-medium text-text-2">Nueva carga</b> para subir el primer archivo de SCCM.
    </div>
    <div v-else class="grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] rounded-lg border border-line">
      <section class="px-[18px] pt-3.5 pb-4" aria-label="Datos vigentes">
        <h2 class="text-xs font-medium text-text-3">Datos vigentes</h2>
        <template v-if="uploads.current">
          <div class="mt-1.5 text-[22px] leading-tight font-semibold tracking-[-0.5px] tabular-nums">
            {{ formatDataDate(uploads.current.dataDate) }}
          </div>
          <div class="mt-2 flex items-center gap-2 text-xs">
            <UploadStatusBadge status="SUCCEEDED" />
            <span class="font-mono text-text-3">{{ formatUploadNumber(uploads.current.id) }}</span>
          </div>
          <dl class="mt-3 flex gap-6">
            <div>
              <dt class="text-xs text-text-3">Filas</dt>
              <dd class="mt-0.5 text-[13px] font-medium tabular-nums">{{ formatNumber(uploads.current.rows) }}</dd>
            </div>
            <div>
              <dt class="text-xs text-text-3">Productos nuevos en esta carga</dt>
              <dd class="mt-0.5 text-[13px] font-medium tabular-nums" :class="{ 'text-danger': uploads.current.pendingNewProducts }">
                {{ formatPending(uploads.current.pendingNewProducts) }}
              </dd>
            </div>
          </dl>
        </template>
        <p v-else class="mt-2 text-[12.5px] text-text-2">Todavía no hay una carga exitosa.</p>
      </section>

      <section class="min-w-0 border-l border-line px-[18px] pt-3.5 pb-4" aria-label="Último archivo procesado">
        <h2 class="text-xs font-medium text-text-3">Último archivo procesado</h2>
        <p class="mt-px truncate text-[11.5px] text-text-3">
          Subido el {{ formatDateTime(uploads.lastProcessed.uploadedAt) }} · {{ uploads.lastProcessed.userName }}
        </p>

        <p v-if="uploads.lastProcessed.isCurrent" class="mt-3 flex items-start gap-1.5 text-[12.5px] text-text-2">
          <Check class="mt-px size-3.5 flex-none stroke-[2.2] text-blue" />
          Es la misma carga de los datos vigentes ({{ formatUploadNumber(uploads.lastProcessed.id) }}).
        </p>

        <template v-else>
          <div class="mt-1.5 text-base leading-tight font-semibold tracking-[-0.3px] tabular-nums">
            {{ formatDataDate(uploads.lastProcessed.dataDate) }}
          </div>
          <div class="mt-1.5 flex items-center gap-2 text-xs">
            <UploadStatusBadge :status="uploads.lastProcessed.status" />
            <span class="font-mono text-text-3">{{ formatUploadNumber(uploads.lastProcessed.id) }}</span>
          </div>

          <div
            v-if="uploads.lastProcessed.status === 'FAILED'"
            class="mt-3 flex items-start gap-[9px] rounded-sm bg-[#FEF1E7] px-3 py-[9px] text-[12.5px] text-danger"
          >
            <TriangleAlert class="mt-px size-[15px] flex-none stroke-[1.8] text-orange" />
            <div>
              <b class="font-semibold">La carga falló.</b>
              {{ uploads.lastProcessed.errorCount }} {{ uploads.lastProcessed.errorCount === 1 ? 'error' : 'errores' }}; no se importó ningún dato.
              <button type="button" class="ml-1 text-blue hover:underline" @click="emit('view', uploads.lastProcessed.id)">Ver errores</button>
            </div>
          </div>

          <template v-else>
            <dl class="mt-3 flex gap-6">
              <div>
                <dt class="text-xs text-text-3">Filas</dt>
                <dd class="mt-0.5 text-[13px] font-medium tabular-nums">{{ formatNumber(uploads.lastProcessed.rows ?? 0) }}</dd>
              </div>
              <div>
                <dt class="text-xs text-text-3">Productos nuevos</dt>
                <dd class="mt-0.5 text-[13px] font-medium tabular-nums" :class="{ 'text-danger': uploads.lastProcessed.pendingNewProducts }">
                  {{ formatPending(uploads.lastProcessed.pendingNewProducts ?? 0) }}
                </dd>
              </div>
            </dl>
            <p v-if="uploads.lastProcessed.isOlderThanCurrent" class="mt-2.5 text-[12.5px] text-text-2">
              Es más antiguo que los datos vigentes.
              <button type="button" class="ml-1 text-blue hover:underline" @click="emit('view', uploads.lastProcessed.id)">Ver detalle</button>
            </p>
          </template>
        </template>
      </section>
    </div>
  </div>
</template>
