<script setup lang="ts">
const props = withDefaults(defineProps<{
  value: number
  decimals?: number
  unit?: string
  isNeutral?: boolean
}>(), { decimals: 0, unit: '' })

const text = computed(() => {
  const amount = `${formatNumber(Math.abs(props.value), props.decimals)}${props.unit}`
  if (props.value > 0) return `▲ +${amount}`
  if (props.value < 0) return `▼ −${amount}`
  return `= ${amount}`
})

const colorClass = computed(() => {
  if (props.isNeutral || props.value === 0) return 'bg-[#F4F4F5] text-text-2'
  return props.value > 0 ? 'bg-[#FEF1E7] text-danger' : 'bg-[#EAF2F9] text-[#0B4F7C]'
})
</script>

<template>
  <span class="inline-block rounded-full px-[7px] py-0.5 text-[11.5px] font-semibold whitespace-nowrap tabular-nums" :class="colorClass">
    {{ text }}
  </span>
</template>
