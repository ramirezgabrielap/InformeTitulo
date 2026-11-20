<script setup lang="ts">
import { Plus } from '@lucide/vue'
</script>

<template>
  <NuxtRouteAnnouncer />
  <div class="flex items-center gap-3 p-4">
    <h1 class="font-medium">
      <span class="text-blue">CENCO</span>mpliance
    </h1>
    <Button><Plus /> Nuevo</Button>
    <Button variant="outline">Exportar PDF</Button>
  </div>
</template>
