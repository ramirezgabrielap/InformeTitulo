<script setup lang="ts">
import type { BrandRow } from '#shared/types/catalogs'

defineProps<{
  brands: BrandRow[]
  emptyMessage: string
}>()

const isDescending = defineModel<boolean>('isDescending', { required: true })
</script>

<template>
  <table class="w-full border-collapse text-left">
    <thead>
      <tr class="h-[34px] border-b border-line text-xs text-text-3">
        <th class="pl-5 font-medium" :aria-sort="isDescending ? 'descending' : 'ascending'">
          <button type="button" class="font-medium hover:text-text" @click="isDescending = !isDescending">
            Nombre <span class="ml-1">{{ isDescending ? '↓' : '↑' }}</span>
          </button>
        </th>
        <th class="font-medium">Administración</th>
        <th class="font-medium">Especialista</th>
        <th class="pr-5 text-right font-medium">Productos</th>
      </tr>
    </thead>
    <tbody>
      <tr v-if="brands.length === 0">
        <td colspan="4" class="h-20 text-center text-text-3">{{ emptyMessage }}</td>
      </tr>
      <tr v-for="brand in brands" :key="brand.id" class="h-10 border-b border-line-soft hover:bg-[#FAFAFB]">
        <td class="pl-5">
          <span class="flex items-center gap-2.5 font-medium">
            <span
              class="grid size-5 shrink-0 place-items-center rounded-[5px] bg-[#F1F1F3] text-[10.5px] font-semibold text-text-3"
              aria-hidden="true"
            >
              {{ brand.name.charAt(0).toUpperCase() }}
            </span>
            {{ brand.name }}
          </span>
        </td>
        <td>
          <AdministrationBadge :administration="brand.administration" :is-free="brand.isFree" />
        </td>
        <td>
          <template v-if="brand.specialist">{{ brand.specialist.name }} {{ brand.specialist.lastName }}</template>
          <span v-else class="text-text-3">—</span>
        </td>
        <td class="pr-5 text-right tabular-nums">
          <NuxtLink :to="{ path: '/catalogs/products', query: { brand: brand.id } }" class="text-blue hover:underline">
            {{ formatNumber(brand.productCount) }}
          </NuxtLink>
        </td>
      </tr>
    </tbody>
  </table>
</template>
