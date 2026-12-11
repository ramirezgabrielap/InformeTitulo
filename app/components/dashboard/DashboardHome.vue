<script setup lang="ts">
import { CircleCheck, Package, TagX, UserX } from '@lucide/vue'

const { data: alerts } = useFetch('/api/dashboard/alerts')
const { data: failedUpload } = useFetch('/api/dashboard/failed-upload')
const isFailedUploadOpen = ref(false)
const { data: indicator } = useFetch('/api/dashboard/unauthorized-indicator')
const { data: unauthorizedChanges, status: changesStatus } = useFetch('/api/dashboard/unauthorized-changes')

const tiles = computed(() => {
  const values = alerts.value
  if (!values) return []
  return [
    {
      icon: UserX,
      count: values.brandsWithoutSpecialist,
      label: 'Marcas sin especialista',
      action: 'Asignar',
      to: { path: '/catalogs/brands', query: { specialist: 'none' } }
    },
    {
      icon: TagX,
      count: values.specialistsWithoutBrands,
      label: values.specialistsWithoutBrands === 1 ? 'Especialista sin marcas asignadas' : 'Especialistas sin marcas asignadas',
      action: 'Asignar',
      to: { path: '/catalogs/specialists', query: { brands: 'withoutBrands' } }
    },
    {
      icon: Package,
      count: values.pendingProducts,
      label: values.pendingProducts === 1 ? 'Producto pendiente de clasificación' : 'Productos pendientes de clasificación',
      action: 'Clasificar',
      to: { path: '/catalogs/products', query: { classification: 'pending' } }
    }
  ].filter(tile => tile.count > 0)
})
</script>

<template>
  <div>
    <PageHeader title="Dashboard">
      <template #actions>
        <LatestDataDateLink />
      </template>
    </PageHeader>
    <div class="px-5 pt-5 pb-8">
      <WelcomeGreeting />
      <FailedUploadBanner v-if="failedUpload" v-bind="failedUpload" @view="isFailedUploadOpen = true" />
      <div v-if="tiles.length" class="grid grid-cols-3 gap-4">
        <AlertTile v-for="tile in tiles" :key="tile.to.path" v-bind="tile" />
      </div>
      <div v-else-if="alerts" class="flex items-center gap-2 rounded-lg border border-line px-4 py-3.5 text-[13px] text-text-2">
        <CircleCheck class="size-4 text-blue" :stroke-width="1.8" />
        Todo al día
      </div>
      <div v-if="changesStatus === 'success'" class="mt-4 grid grid-cols-[minmax(0,.8fr)_minmax(0,1.1fr)_minmax(0,1.1fr)] items-start gap-4">
        <UnauthorizedIndicator v-if="indicator" v-bind="indicator" />
        <div v-else />
        <ProductChangesCard kind="increase" title="Pago no autorizado al alza" :group="unauthorizedChanges?.increases ?? null" is-top-caption />
        <ProductChangesCard kind="unchanged" title="Pago no autorizado sin cambios" :group="unauthorizedChanges?.unchanged ?? null" is-top-caption />
      </div>
    </div>
    <UploadDetailDialog v-model:open="isFailedUploadOpen" :upload-id="failedUpload?.id ?? null" error-message="" />
  </div>
</template>
