<script setup lang="ts">
import { Package } from '@lucide/vue'

const { data: alerts } = useFetch('/api/dashboard/alerts')

const tiles = computed(() => {
  const values = alerts.value
  if (!values) return []
  return [
    {
      icon: Package,
      count: values.pendingProducts,
      label: 'Productos pendientes de clasificación',
      action: 'Clasificar',
      to: { path: '/catalogs/products', query: { classification: 'pending' } }
    }
  ].filter(tile => tile.count > 0)
})
</script>

<template>
  <div>
    <PageHeader title="Dashboard" />
    <div class="px-5 pt-5 pb-8">
      <div v-if="tiles.length" class="grid grid-cols-3 gap-4">
        <AlertTile v-for="tile in tiles" :key="tile.label" v-bind="tile" />
      </div>
    </div>
  </div>
</template>
