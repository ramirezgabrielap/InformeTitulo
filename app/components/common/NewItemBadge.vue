<script setup lang="ts">
withDefaults(defineProps<{
  label: string
  hint?: string
}>(), { hint: 'Creado por esta carga' })
</script>

<template>
  <span
    class="inline-flex items-center rounded-full align-[1px] bg-[#E9F5EC] px-[7px] py-px text-[11px] font-medium whitespace-nowrap text-[#256B3E]"
    :title="hint"
  >
    {{ label }}
  </span>
</template>
