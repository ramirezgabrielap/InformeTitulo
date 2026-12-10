<script setup lang="ts">
export interface CommitteeRankingRow {
  name: string
  detail: string
  installations: number
  share: number
  previous: number | null
}

const props = defineProps<{
  label: string
  rows: CommitteeRankingRow[]
  hasPrevious: boolean
}>()

const maxInstallations = computed(() => props.rows[0]?.installations ?? 0)
</script>

<template>
  <table class="w-full table-fixed border-collapse text-left text-[12.5px]">
    <thead>
      <tr class="h-[30px] border-b border-line text-[11.5px] text-text-3">
        <th class="w-9 pl-3 font-medium">#</th>
        <th class="px-3 font-medium">{{ label }}</th>
        <th class="w-[18%] px-2" />
        <th class="w-[92px] px-3 text-right font-medium">Instalaciones</th>
        <th class="w-[96px] px-3 text-right font-medium whitespace-nowrap">% del total</th>
        <th class="w-[84px] px-3 text-right font-medium">Var.</th>
      </tr>
    </thead>
    <tbody>
      <tr v-if="rows.length === 0">
        <td colspan="6" class="h-20 text-center text-text-3">Sin instalaciones de Pago no autorizadas en este cierre.</td>
      </tr>
      <tr v-for="(row, index) in rows" :key="row.name" class="h-[34px] border-b border-line-soft last:border-b-0">
        <td class="pl-3 text-text-3 tabular-nums">{{ index + 1 }}</td>
        <td class="truncate px-3" :title="`${row.name} · ${row.detail}`">
          <span class="font-semibold">{{ row.name }}</span>
          <span class="text-xs text-text-3"> · {{ row.detail }}</span>
        </td>
        <td class="px-2"><ProportionBar :value="row.installations" :max="maxInstallations" is-alert /></td>
        <td class="px-3 text-right tabular-nums">{{ formatNumber(row.installations) }}</td>
        <td class="px-3 text-right font-semibold text-danger tabular-nums">{{ formatNumber(row.share, 1) }} %</td>
        <td class="px-3 text-right">
          <span v-if="!hasPrevious" class="text-text-3">—</span>
          <NewItemBadge v-else-if="row.previous === null" label="Nuevo" hint="No estaba en el cierre anterior" />
          <DeltaBadge v-else :value="row.installations - row.previous" />
        </td>
      </tr>
    </tbody>
  </table>
</template>
