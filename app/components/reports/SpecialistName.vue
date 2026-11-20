<script setup lang="ts">
const props = defineProps<{
  fullName: string
  hasBrands: boolean
}>()

const initials = computed(() => getInitials(props.fullName))
</script>

<template>
  <span class="inline-flex max-w-full items-center gap-[9px]">
    <span class="grid size-6 shrink-0 place-items-center rounded-full bg-blue-soft text-[10px] font-semibold text-blue">{{ initials }}</span>
    <span class="truncate">{{ fullName }}</span>
    <span v-if="!hasBrands" class="shrink-0 rounded-full bg-[#FEF1E7] px-[7px] py-px text-[11px] font-semibold text-danger">Sin marcas</span>
  </span>
</template>
