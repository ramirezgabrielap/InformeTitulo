<script setup lang="ts">
import type { TopPaidBrand } from '#shared/types/reports'

const props = defineProps<{
  brands: TopPaidBrand[]
}>()

const maxInstallations = computed(() => props.brands[0]?.installations ?? 0)
</script>

<template>
  <table class="w-full table-fixed border-collapse text-left text-[12.5px]">
    <thead>
      <tr class="h-[30px] border-b border-line text-[11.5px] text-text-3">
        <th class="w-11 pl-3 font-medium">#</th>
        <th class="px-3 font-medium">Marca</th>
        <th class="w-[150px] px-3 font-medium">Administración</th>
        <th class="w-[28%] px-3" />
        <th class="w-24 px-3 text-right font-medium">Instalaciones</th>
      </tr>
    </thead>
    <tbody>
      <tr v-if="brands.length === 0">
        <td colspan="5" class="h-20 text-center text-text-3">Aún no hay marcas con productos de Pago.</td>
      </tr>
      <tr v-for="(brand, index) in brands" :key="brand.name" class="h-[34px] border-b border-line-soft last:border-b-0">
        <td class="pl-3 text-text-3 tabular-nums">{{ index + 1 }}</td>
        <td class="truncate px-3 font-medium" :title="brand.name">{{ brand.name }}</td>
        <td class="px-3"><AdministrationBadge :administration="brand.administration" :is-free="false" /></td>
        <td class="px-3"><ProportionBar :value="brand.installations" :max="maxInstallations" /></td>
        <td class="px-3 text-right tabular-nums">{{ formatNumber(brand.installations) }}</td>
      </tr>
    </tbody>
  </table>
</template>
