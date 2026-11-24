<script setup lang="ts">
defineProps<{
  label: string
}>()
</script>

<template>
  <span
    class="inline-flex items-center rounded-full align-[1px] bg-[#E9F5EC] px-[7px] py-px text-[11px] font-medium whitespace-nowrap text-[#256B3E]"
    title="Creado por esta carga"
  >
    {{ label }}
  </span>
</template>
