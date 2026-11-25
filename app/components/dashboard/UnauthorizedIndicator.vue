<script setup lang="ts">
import { TriangleAlert } from '@lucide/vue'

const props = defineProps<{
  unauthorized: number
  paid: number
  complianceMinimum: number
}>()

const unauthorizedShare = computed(() => props.paid ? (props.unauthorized / props.paid) * 100 : 0)
</script>

<template>
  <section class="rounded-lg border border-line px-5 pt-4 pb-[18px]">
    <h2 class="flex items-center gap-1.5 text-xs font-medium text-text-3">
      <TriangleAlert class="size-3.5 shrink-0 text-orange" :stroke-width="1.8" />
      % instalaciones Pago no autorizadas
    </h2>
    <p class="mt-1.5 text-[32px] leading-tight font-semibold tracking-[-0.8px] tabular-nums">
      {{ formatPercent(unauthorized, paid) }}
    </p>
    <p class="mt-0.5 text-xs text-text-3">
      <b class="font-semibold text-text-2">{{ formatNumber(unauthorized) }}</b> de {{ formatNumber(paid) }} instalaciones de Pago
    </p>
    <CompliancePill class="mt-3" :compliance="100 - unauthorizedShare" :minimum="complianceMinimum" />
  </section>
</template>
