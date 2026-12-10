<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import type { ManagementExternalBrand } from '#shared/types/reports'

const props = defineProps<{
  brands: ManagementExternalBrand[]
  hasPrevious: boolean
}>()

const { page, pageSize, pageRows } = usePagination(toRef(props, 'brands'))
const isPrinting = useMediaQuery('print')
const shownRows = computed(() => (isPrinting.value ? props.brands : pageRows.value))
const firstIndex = computed(() => (isPrinting.value ? 0 : (page.value - 1) * pageSize.value))
</script>

<template>
  <table class="w-full table-fixed border-collapse text-left text-[12.5px]">
    <thead>
      <tr class="h-[30px] border-b border-line text-[11.5px] text-text-3">
        <th class="w-9 pl-3 font-medium">#</th>
        <th class="px-3 font-medium">Marca</th>
        <th class="w-[26%] px-3 font-medium">Especialista</th>
        <th class="w-[132px] px-3 text-right font-medium">Instalaciones Pago</th>
        <th class="w-[116px] px-3 text-right font-medium">No autorizadas</th>
        <th class="w-[84px] px-3 text-right font-medium">Var.</th>
      </tr>
    </thead>
    <tbody>
      <tr v-if="brands.length === 0">
        <td colspan="6" class="h-20 text-center text-text-3">Aún no hay marcas externas.</td>
      </tr>
      <tr v-for="(brand, index) in shownRows" :key="brand.name" class="h-[34px] border-b border-line-soft last:border-b-0">
        <td class="pl-3 text-text-3 tabular-nums">{{ firstIndex + index + 1 }}</td>
        <td class="truncate px-3 font-semibold" :title="brand.name">{{ brand.name }}</td>
        <td class="px-3">
          <SpecialistName v-if="brand.specialist" :full-name="brand.specialist" has-brands />
          <span v-else class="rounded-full bg-[#FEF1E7] px-[7px] py-px text-[11px] font-semibold text-danger">Sin especialista</span>
        </td>
        <td class="px-3 text-right tabular-nums">{{ formatNumber(brand.installations) }}</td>
        <td class="px-3 text-right tabular-nums">{{ formatNumber(brand.unauthorized) }}</td>
        <td class="px-3 text-right">
          <span v-if="!hasPrevious" class="text-text-3">—</span>
          <NewItemBadge v-else-if="brand.previous === null" label="Nuevo" hint="Sin instalaciones de Pago en el cierre anterior" />
          <DeltaBadge v-else :value="brand.unauthorized - brand.previous" />
        </td>
      </tr>
    </tbody>
  </table>
  <TablePagination v-if="brands.length" class="print-hidden" v-model:page="page" v-model:page-size="pageSize" :total="brands.length" />
</template>
