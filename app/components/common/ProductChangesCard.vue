<script setup lang="ts">
import { Equal, Plus, TrendingDown, TrendingUp } from '@lucide/vue'
import type { ProductChangeGroup } from '#shared/types/reports'

const props = defineProps<{
  kind: 'increase' | 'decrease' | 'unchanged' | 'new'
  title: string
  group: ProductChangeGroup | null
  isTopCaption?: boolean
}>()

const rows = computed(() => props.group?.rows ?? [])
const caption = computed(() => {
  const group = props.group
  if (!group?.total) return ''
  return `${props.isTopCaption ? 'Top ' : ''}${formatNumber(group.rows.length)} de ${formatNumber(group.total)}`
})
const emptyMessage = computed(() => props.group ? 'Sin productos en esta condición.' : 'Se necesita una carga anterior para comparar.')

const KIND_STYLES = {
  increase: { icon: TrendingUp, iconClass: 'text-orange' },
  decrease: { icon: TrendingDown, iconClass: 'text-blue' },
  unchanged: { icon: Equal, iconClass: 'text-text-2' },
  new: { icon: Plus, iconClass: 'text-orange' }
}

const style = computed(() => KIND_STYLES[props.kind])
const isNew = computed(() => props.kind === 'new')
const hasDifference = computed(() => props.kind === 'increase' || props.kind === 'decrease')
const columnCount = computed(() => (isNew.value || hasDifference.value ? 4 : 3) - (isNew.value ? 1 : 0))
</script>

<template>
  <section class="min-w-0 overflow-hidden rounded-lg border border-line">
    <header class="flex items-center justify-between gap-2 border-b border-line px-3.5 py-3">
      <h2 class="flex items-center gap-2 text-[13px] font-semibold">
        <span class="grid size-[22px] place-items-center rounded-md bg-[#F4F4F5]" :class="style.iconClass">
          <component :is="style.icon" class="size-[13px]" />
        </span>
        {{ title }}
      </h2>
      <span v-if="caption" class="text-xs text-text-3 tabular-nums">{{ caption }}</span>
    </header>
    <table class="w-full table-fixed border-collapse text-left text-[12.5px]">
      <thead>
        <tr class="h-[30px] border-b border-line text-[11.5px] text-text-3">
          <th class="px-3 font-medium">Producto</th>
          <th v-if="!isNew" class="w-[70px] px-3 text-right font-medium">Anterior</th>
          <th class="w-[70px] px-3 text-right font-medium">Actual</th>
          <th v-if="hasDifference" class="w-[72px] px-3 text-right font-medium">Var.</th>
          <th v-if="isNew" class="w-[72px] px-3" />
        </tr>
      </thead>
      <tbody>
        <tr v-if="rows.length === 0">
          <td :colspan="columnCount" class="h-20 px-3 text-center text-text-3">{{ emptyMessage }}</td>
        </tr>
        <tr v-for="row in rows" :key="row.name" class="h-[34px] border-b border-line-soft last:border-b-0">
          <td class="truncate px-3" :title="`${row.name} · ${row.brand}`">{{ row.name }}</td>
          <td v-if="!isNew" class="px-3 text-right text-text-3 tabular-nums">{{ formatNumber(row.previous) }}</td>
          <td class="px-3 text-right tabular-nums">{{ formatNumber(row.current) }}</td>
          <td v-if="hasDifference" class="px-3 text-right">
            <DeltaBadge :value="row.current - row.previous" />
          </td>
          <td v-if="isNew" class="px-3 text-right">
            <NewItemBadge label="Nuevo" hint="No estaba en el cierre anterior" />
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
