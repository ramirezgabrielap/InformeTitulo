<script setup lang="ts">
import type { ProductChangeGroup } from '#shared/types/reports'
import type { ChangeKind } from '../common/ProductChangesCard.vue'

const props = defineProps<{
  changes: Record<'increases' | 'decreases' | 'unchanged', ProductChangeGroup> | null
}>()

const EMPTY_GROUP: ProductChangeGroup = { rows: [], total: 0 }

const blocks = computed(() => {
  const changes = props.changes
  const block = (kind: ChangeKind, title: string, group: ProductChangeGroup, captionPrefix: string) => ({
    kind,
    title,
    rows: group.rows,
    caption: changes && group.total > 0 ? `${captionPrefix}${formatNumber(group.rows.length)} de ${formatNumber(group.total)}` : undefined
  })
  return [
    block('increase', 'Al alza', changes?.increases ?? EMPTY_GROUP, 'Top '),
    block('decrease', 'A la baja', changes?.decreases ?? EMPTY_GROUP, 'Top '),
    block('unchanged', 'Sin cambios', changes?.unchanged ?? EMPTY_GROUP, '')
  ]
})

const emptyMessage = computed(() => props.changes ? 'Sin productos en esta condición.' : 'Se necesita una carga anterior para comparar.')
</script>

<template>
  <div class="grid grid-cols-3 items-start gap-4 max-lg:grid-cols-1">
    <ProductChangesCard
      v-for="block in blocks"
      :key="block.kind"
      :kind="block.kind"
      :title="block.title"
      :caption="block.caption"
      :rows="block.rows"
      :empty-message="emptyMessage"
    />
  </div>
</template>
