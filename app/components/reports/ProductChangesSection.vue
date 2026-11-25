<script setup lang="ts">
import type { ProductChangeGroup } from '#shared/types/reports'

defineProps<{
  changes: Record<'increases' | 'decreases' | 'unchanged', ProductChangeGroup> | null
}>()
</script>

<template>
  <div class="grid grid-cols-3 items-start gap-4 max-lg:grid-cols-1">
    <ProductChangesCard kind="increase" title="Al alza" :group="changes?.increases ?? null" is-top-caption />
    <ProductChangesCard kind="decrease" title="A la baja" :group="changes?.decreases ?? null" is-top-caption />
    <ProductChangesCard kind="unchanged" title="Sin cambios" :group="changes?.unchanged ?? null" />
  </div>
</template>
