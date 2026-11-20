<script setup lang="ts">
import type { ProductAuthorization } from '#shared/types/catalogs'

const props = defineProps<{
  authorization: ProductAuthorization | null
}>()

const STYLES = {
  AUTHORIZED: { pill: 'bg-[#EAF2F9] text-[#0B4F7C]', dot: 'bg-blue' },
  UNAUTHORIZED: { pill: 'bg-[#FEF1E7] text-danger', dot: 'bg-orange' },
  PENDING: { pill: 'bg-[#F4F4F5] text-text-2', dot: 'bg-[#A1A1AA]' }
}

const style = computed(() => STYLES[props.authorization ?? 'PENDING'])
const label = computed(() => (props.authorization ? AUTHORIZATION_LABELS[props.authorization] : 'Pendiente'))
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full py-0.5 pr-[9px] pl-2 text-xs font-medium whitespace-nowrap"
    :class="style.pill"
  >
    <span class="size-1.5 rounded-full" :class="style.dot" />
    {{ label }}
  </span>
</template>
