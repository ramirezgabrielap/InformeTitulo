<script setup lang="ts">
import type { StatItem } from '../common/StatsStrip.vue'

const { data: indicators } = useFetch('/api/catalogs/specialists/indicators')

const stats = computed<StatItem[]>(() => {
  const values = indicators.value
  if (!values) return []
  return [
    { label: 'Especialistas', value: formatNumber(values.specialists) },
    {
      label: 'Marcas asignadas',
      value: formatNumber(values.assignedBrands),
      detail: `De ${formatNumber(values.assignableBrands)} marcas no gratuitas`
    },
    { label: 'Promedio por especialista', value: formatNumber(values.brandsPerSpecialist, 1) },
    { label: 'Sin marcas', value: formatNumber(values.withoutBrands), isAlert: values.withoutBrands > 0 }
  ]
})
</script>

<template>
  <div>
    <PageHeader title="Especialistas" />
    <StatsStrip :items="stats" />
  </div>
</template>
