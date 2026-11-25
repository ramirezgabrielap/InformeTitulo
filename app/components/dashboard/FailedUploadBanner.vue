<script setup lang="ts">
import { ArrowRight, TriangleAlert } from '@lucide/vue'
import { formatDataDate } from '#shared/utils/formatUploadNumber'

defineProps<{
  dataDate: string
  uploadedAt: string
  errorCount: number
}>()

const emit = defineEmits<{ view: [] }>()
</script>

<template>
  <div class="mb-3 flex items-center gap-3 rounded-lg bg-[#FEF1E7] px-3.5 py-2.5">
    <TriangleAlert class="size-4 flex-none text-orange" :stroke-width="1.8" />
    <p class="min-w-0 flex-1 text-[13px] text-danger">
      <b class="font-semibold">La última carga falló</b>
      <span class="ml-2.5 text-xs opacity-80">
        Datos del {{ formatDataDate(dataDate) }} · subida el {{ formatDateTime(uploadedAt) }} ·
        {{ errorCount }} {{ errorCount === 1 ? 'error' : 'errores' }}
      </span>
    </p>
    <Button variant="outline" class="border-[#F6D3BC] bg-surface" @click="emit('view')">
      Ver detalle <ArrowRight />
    </Button>
  </div>
</template>
