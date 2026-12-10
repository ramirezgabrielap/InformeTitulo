<script setup lang="ts">
import { FileDown, LoaderCircle } from '@lucide/vue'
import { formatDataDate } from '#shared/utils/formatUploadNumber'
import { REPORT_PAGES } from '#shared/schemas/reportPdfSchema'

const props = defineProps<{
  report: keyof typeof REPORT_PAGES
  month?: string
  period?: string
}>()

const { showToast } = useToast()
const isExporting = ref(false)

const fileName = computed(() => `Reporte ${REPORT_PAGES[props.report]} ${props.period ?? formatDataDate(new Date())}.pdf`)

async function exportPdf() {
  isExporting.value = true
  try {
    const pdf = await $fetch<Blob>('/api/reports/pdf', {
      query: { report: props.report, month: props.month },
      responseType: 'blob'
    })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(pdf)
    link.download = fileName.value
    link.click()
    URL.revokeObjectURL(link.href)
  }
  catch {
    showToast('No se pudo generar el PDF. Revisa que Google Chrome esté instalado.')
  }
  finally {
    isExporting.value = false
  }
}
</script>

<template>
  <Button data-report-ready variant="outline" class="print-hidden" :disabled="isExporting" @click="exportPdf">
    <LoaderCircle v-if="isExporting" class="animate-spin" />
    <FileDown v-else />
    {{ isExporting ? 'Generando PDF…' : 'Exportar PDF' }}
  </Button>
</template>
