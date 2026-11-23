<script setup lang="ts">
import { Eye } from '@lucide/vue'
import type { UploadListRow } from '#shared/types/dataUploads'
import { formatDataDate, formatUploadNumber } from '#shared/utils/formatUploadNumber'

defineProps<{
  uploads: UploadListRow[]
  emptyMessage: string
}>()

const emit = defineEmits<{ view: [id: number] }>()
</script>

<template>
  <table class="w-full border-collapse text-left">
    <thead>
      <tr class="h-[34px] border-b border-line text-xs text-text-3">
        <th class="pl-5 font-medium">ID</th>
        <th class="font-medium" aria-sort="descending">Fecha <span class="ml-1">↓</span></th>
        <th class="font-medium">Estado</th>
        <th class="text-right font-medium">Filas</th>
        <th class="pl-8 font-medium">Cargado por</th>
        <th class="font-medium">Fecha de la carga</th>
        <th class="w-12" />
      </tr>
    </thead>
    <tbody>
      <tr v-if="uploads.length === 0">
        <td colspan="7" class="h-20 text-center text-text-3">{{ emptyMessage }}</td>
      </tr>
      <tr
        v-for="upload in uploads"
        :key="upload.id"
        class="h-10 border-b border-line-soft"
        :class="upload.status === 'DELETED' ? 'text-text-3' : 'hover:bg-[#FAFAFB]'"
      >
        <td class="pl-5 font-mono text-[12.5px]">{{ formatUploadNumber(upload.id) }}</td>
        <td class="tabular-nums" :class="{ 'font-medium': upload.status !== 'DELETED' }">{{ formatDataDate(upload.dataDate) }}</td>
        <td><UploadStatusBadge :status="upload.status" /></td>
        <td class="text-right tabular-nums">
          <template v-if="upload.rows !== null">{{ formatNumber(upload.rows) }}</template>
          <span v-else class="text-text-3">—</span>
        </td>
        <td class="pl-8">{{ upload.userName }}</td>
        <td class="text-text-2 tabular-nums" :class="{ 'text-text-3': upload.status === 'DELETED' }">{{ formatDateTime(upload.uploadedAt) }}</td>
        <td class="pr-3 text-right">
          <Button
            variant="ghost"
            size="icon"
            :aria-label="`Ver detalle de la carga ${formatUploadNumber(upload.id)}`"
            title="Ver detalle"
            @click="emit('view', upload.id)"
          >
            <Eye />
          </Button>
        </td>
      </tr>
    </tbody>
  </table>
</template>
