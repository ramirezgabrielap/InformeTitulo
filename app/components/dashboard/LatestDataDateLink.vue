<script setup lang="ts">
const { data } = useFetch('/api/dashboard/latest-data-date')
</script>

<template>
  <NuxtLink v-if="data" to="/tools/data-upload" class="text-xs text-text-3 hover:underline">
    <template v-if="data.dataDate">
      Última carga
      <b class="font-medium text-text-2" :title="formatDataDate(data.dataDate)">{{ formatRelativeDate(data.dataDate) }}</b>
    </template>
    <template v-else>
      Sin cargas
    </template>
  </NuxtLink>
</template>
