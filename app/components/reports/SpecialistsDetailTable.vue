<script setup lang="ts">
import type { SpecialistLoad } from '#shared/types/reports'

defineProps<{
  specialists: SpecialistLoad[]
}>()
</script>

<template>
  <table class="w-full table-fixed border-collapse text-left text-[12.5px]">
    <thead>
      <tr class="h-[30px] border-b border-line text-[11.5px] text-text-3">
        <th class="w-[34%] px-3 font-medium">Nombre</th>
        <th class="px-3 font-medium">Correo</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="specialist in specialists" :key="specialist.email" class="h-[34px] border-b border-line-soft last:border-b-0">
        <td class="px-3">
          <SpecialistName :full-name="`${specialist.name} ${specialist.lastName}`" :has-brands="specialist.brands > 0" />
        </td>
        <td class="truncate px-3 text-text-3" :title="specialist.email">{{ specialist.email }}</td>
      </tr>
    </tbody>
  </table>
</template>
