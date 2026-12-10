<script setup lang="ts">
import { FileSpreadsheet, LoaderCircle } from '@lucide/vue'

const props = defineProps<{
  period: string
}>()

const { showToast } = useToast()
const isExporting = ref(false)

async function exportMatrix() {
  isExporting.value = true
  try {
    const matrix = await $fetch<Blob>('/api/reports/committee/matrix', { responseType: 'blob' })
    downloadFile(matrix, `Matriz Comité EETT ${props.period}.xlsx`)
  }
  catch {
    showToast('No se pudo generar el archivo XLSX.')
  }
  finally {
    isExporting.value = false
  }
}
</script>

<template>
  <Button variant="outline" class="print-hidden" :disabled="isExporting" @click="exportMatrix">
    <LoaderCircle v-if="isExporting" class="animate-spin" />
    <FileSpreadsheet v-else />
    {{ isExporting ? 'Generando XLSX…' : 'Exportar XLSX' }}
  </Button>
</template>
