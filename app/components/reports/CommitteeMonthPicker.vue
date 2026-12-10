<script setup lang="ts">
const props = defineProps<{
  months: { month: string, isPreliminary: boolean }[]
}>()

const selected = defineModel<string>({ required: true })

const yearOptions = computed(() => [...new Set(props.months.map(item => splitMonth(item.month).year))]
  .map(year => ({ value: year, label: String(year) })))

const selectedYear = computed<number | null>({
  get: () => splitMonth(selected.value).year,
  set: (year) => {
    const latestOfYear = props.months.find(item => splitMonth(item.month).year === year)
    if (latestOfYear) selected.value = latestOfYear.month
  }
})

const monthOptions = computed(() => props.months
  .filter(item => splitMonth(item.month).year === selectedYear.value)
  .map(item => {
    const { monthNumber } = splitMonth(item.month)
    return { value: monthNumber, label: `${capitalize(getMonthName(monthNumber))}${item.isPreliminary ? ' (preliminar)' : ''}` }
  }))

const selectedMonthNumber = computed<number | null>({
  get: () => splitMonth(selected.value).monthNumber,
  set: (monthNumber) => {
    if (monthNumber) selected.value = `${selectedYear.value}-${String(monthNumber).padStart(2, '0')}`
  }
})
</script>

<template>
  <div class="flex items-center gap-2">
    <label for="committee-year" class="sr-only">Año</label>
    <NativeSelect id="committee-year" v-model="selectedYear" :options="yearOptions" class="w-[84px]" />
    <label for="committee-month" class="sr-only">Mes</label>
    <NativeSelect id="committee-month" v-model="selectedMonthNumber" :options="monthOptions" class="w-[190px]" />
  </div>
</template>
