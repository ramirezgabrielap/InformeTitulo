<script setup lang="ts">
import type { DataUploadStatus } from '#shared/types/dataUploads'

const props = defineProps<{
  status: DataUploadStatus
}>()

const STYLES: Record<DataUploadStatus, { pill: string, dot: string | null }> = {
  SUCCEEDED: { pill: 'bg-[#EAF2F9] text-[#0B4F7C]', dot: 'bg-blue' },
  FAILED: { pill: 'bg-[#FEF1E7] text-danger', dot: 'bg-orange' },
  DELETED: { pill: 'bg-[#F4F4F5] text-text-3', dot: null }
}

const style = computed(() => STYLES[props.status])
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full py-0.5 pr-[9px] text-xs font-medium whitespace-nowrap"
    :class="[style.pill, style.dot ? 'pl-2' : 'pl-[9px]']"
  >
    <span v-if="style.dot" class="size-1.5 rounded-full" :class="style.dot" />
    {{ UPLOAD_STATUS_LABELS[status] }}
  </span>
</template>
