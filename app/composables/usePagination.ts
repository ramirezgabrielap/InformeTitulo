import type { Ref } from 'vue'

export function usePagination<T>(rows: Ref<T[]>) {
  const page = ref(1)
  const pageSize = ref(25)

  const pageRows = computed(() => rows.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value))

  watch([() => rows.value.length, pageSize], () => {
    const pageCount = Math.max(1, Math.ceil(rows.value.length / pageSize.value))
    if (page.value > pageCount) page.value = pageCount
  })

  return { page, pageSize, pageRows }
}
