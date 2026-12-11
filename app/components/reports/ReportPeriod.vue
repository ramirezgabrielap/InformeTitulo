<script setup lang="ts">
import { formatDataDate } from '#shared/utils/formatUploadNumber'

defineProps<{
  latestDate: string | null
  previousDate?: string | null
}>()
</script>

<template>
  <div class="flex items-center gap-2.5 text-xs text-text-3">
    <span>Última carga <b class="font-medium text-text-2">{{ latestDate ? formatDataDate(latestDate) : '—' }}</b></span>
    <template v-if="previousDate !== undefined">
      <span class="size-[3px] rounded-full bg-[#C9C9CF]" />
      <span>Anterior <b class="font-medium text-text-2">{{ previousDate ? formatDataDate(previousDate) : '—' }}</b></span>
    </template>
  </div>
</template>
