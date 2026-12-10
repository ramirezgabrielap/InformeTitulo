<script setup lang="ts">
const props = defineProps<{
  paymentTypes: { paid: number, free: number, freemium: number, included: number, paidAuthorized: number, paidUnauthorized: number }
}>()

const { tooltip, showTooltip, hideTooltip } = useChartTooltip()

const segments = computed(() => [
  { name: 'Pago', value: props.paymentTypes.paid, color: '#1376B8' },
  { name: 'Free', value: props.paymentTypes.free, color: '#A1A1AA' },
  { name: 'Freemium', value: props.paymentTypes.freemium, color: '#CFCFD4' },
  { name: 'Incluido', value: props.paymentTypes.included, color: '#E8E8EB' }
])
const total = computed(() => segments.value.reduce((sum, segment) => sum + segment.value, 0))

const paidSegments = computed(() => [
  { name: 'Pago autorizado', value: props.paymentTypes.paidAuthorized, color: '#1376B8' },
  { name: 'Pago no autorizado', value: props.paymentTypes.paidUnauthorized, color: '#F76F15' }
])

const widthOf = (value: number, of: number) => `${of ? (value / of) * 100 : 0}%`
</script>

<template>
  <div>
    <p class="mb-3 text-xs text-text-3">
      {{ formatNumber(total) }} instalaciones en el cierre
    </p>
    <div class="flex h-[22px] gap-0.5 overflow-hidden rounded-[5px]">
      <span
        v-for="segment in segments.filter(item => item.value > 0)"
        :key="segment.name"
        class="block h-full min-w-1"
        :style="{ width: widthOf(segment.value, total), background: segment.color }"
        @mousemove="showTooltip($event, segment.name, `${formatNumber(segment.value)} instalaciones · ${formatPercent(segment.value, total)}`)"
        @mouseleave="hideTooltip"
      />
    </div>
    <ul class="mt-4 flex flex-col gap-2">
      <li
        v-for="(segment, index) in segments"
        :key="segment.name"
        class="grid grid-cols-[10px_1fr_auto_52px] items-center gap-2.5 text-[13px]"
        :class="index === 0 ? 'font-semibold text-text' : 'text-text-2'"
      >
        <i class="size-2.5 rounded-[3px]" :style="{ background: segment.color }" />
        <span>{{ segment.name }}</span>
        <span class="text-right tabular-nums">{{ formatNumber(segment.value) }}</span>
        <span class="text-right font-normal text-text-3 tabular-nums">{{ formatPercent(segment.value, total) }}</span>
      </li>
    </ul>
    <div class="mt-4 border-t border-line pt-3.5">
      <p class="text-xs text-text-3">
        Dentro de Pago
      </p>
      <div class="mt-1.5 flex h-3 gap-0.5 overflow-hidden rounded">
        <span
          v-for="segment in paidSegments.filter(item => item.value > 0)"
          :key="segment.name"
          class="block h-full min-w-1"
          :style="{ width: widthOf(segment.value, paymentTypes.paid), background: segment.color }"
          @mousemove="showTooltip($event, segment.name, `${formatNumber(segment.value)} instalaciones · ${formatPercent(segment.value, paymentTypes.paid)}`)"
          @mouseleave="hideTooltip"
        />
      </div>
      <div class="mt-2 flex justify-between text-[12.5px] text-text-2">
        <span>Autorizado <b class="font-semibold text-text tabular-nums">{{ formatNumber(paymentTypes.paidAuthorized) }}</b></span>
        <span class="text-danger">No autorizado <b class="font-semibold tabular-nums">{{ formatNumber(paymentTypes.paidUnauthorized) }}</b></span>
      </div>
    </div>
    <ChartTooltip :tooltip="tooltip" />
  </div>
</template>
