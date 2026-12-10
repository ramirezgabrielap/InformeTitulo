<script setup lang="ts">
defineProps<{
  withoutSpecialist: { name: string, unauthorized: number }[]
  withoutSpecialistTotal: number
  newWithoutSpecialist: { name: string, unauthorized: number }[]
  specialistsWithoutBrands: string[]
}>()
</script>

<template>
  <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
    <ReportCard title="Marcas externas sin especialista" has-table :caption="withoutSpecialistTotal ? `Top ${withoutSpecialist.length} de ${formatNumber(withoutSpecialistTotal)}` : ''">
      <table class="w-full table-fixed border-collapse text-left text-[12.5px]">
        <thead>
          <tr class="h-[30px] border-b border-line text-[11.5px] text-text-3">
            <th class="px-3 font-medium">Marca</th>
            <th class="w-[110px] px-3 text-right font-medium">No autorizadas</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="withoutSpecialist.length === 0">
            <td colspan="2" class="h-16 text-center text-text-3">Todas las marcas externas tienen especialista.</td>
          </tr>
          <tr v-for="brand in withoutSpecialist" :key="brand.name" class="h-[34px] border-b border-line-soft">
            <td class="truncate px-3" :title="brand.name">{{ brand.name }}</td>
            <td class="px-3 text-right tabular-nums">{{ formatNumber(brand.unauthorized) }}</td>
          </tr>
          <tr v-if="withoutSpecialistTotal > withoutSpecialist.length" class="h-[34px]">
            <td colspan="2" class="px-3">
              <NuxtLink to="/catalogs/brands?specialist=none" class="text-blue hover:underline">
                y {{ formatNumber(withoutSpecialistTotal - withoutSpecialist.length) }} más
              </NuxtLink>
            </td>
          </tr>
        </tbody>
      </table>
    </ReportCard>

    <ReportCard title="Marcas nuevas sin especialista" has-table>
      <table class="w-full table-fixed border-collapse text-left text-[12.5px]">
        <thead>
          <tr class="h-[30px] border-b border-line text-[11.5px] text-text-3">
            <th class="px-3 font-medium">Marca</th>
            <th class="w-[110px] px-3 text-right font-medium">No autorizadas</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="newWithoutSpecialist.length === 0">
            <td colspan="2" class="h-16 text-center text-text-3">Sin marcas nuevas sin especialista este mes.</td>
          </tr>
          <tr v-for="brand in newWithoutSpecialist" :key="brand.name" class="h-[34px] border-b border-line-soft last:border-b-0">
            <td class="px-3">
              <span class="flex min-w-0 items-center gap-1.5">
                <span class="truncate" :title="brand.name">{{ brand.name }}</span>
                <NewItemBadge label="Nueva" hint="Creada por una carga de este mes" />
              </span>
            </td>
            <td class="px-3 text-right tabular-nums">{{ formatNumber(brand.unauthorized) }}</td>
          </tr>
        </tbody>
      </table>
    </ReportCard>

    <ReportCard title="Especialistas sin marcas" has-table>
      <table class="w-full table-fixed border-collapse text-left text-[12.5px]">
        <thead>
          <tr class="h-[30px] border-b border-line text-[11.5px] text-text-3">
            <th class="px-3 font-medium">Especialista</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="specialistsWithoutBrands.length === 0">
            <td class="h-16 text-center text-text-3">Todos los especialistas tienen marcas.</td>
          </tr>
          <tr v-for="name in specialistsWithoutBrands" :key="name" class="h-[34px] border-b border-line-soft last:border-b-0">
            <td class="px-3"><SpecialistName :full-name="name" has-brands /></td>
          </tr>
        </tbody>
      </table>
    </ReportCard>
  </div>
</template>
