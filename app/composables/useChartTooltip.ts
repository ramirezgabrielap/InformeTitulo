export interface ChartTooltipState {
  isVisible: boolean
  x: number
  y: number
  title: string
  detail: string
}

export function useChartTooltip() {
  const tooltip = reactive<ChartTooltipState>({ isVisible: false, x: 0, y: 0, title: '', detail: '' })

  function showTooltip(event: MouseEvent, title: string, detail: string) {
    Object.assign(tooltip, { isVisible: true, x: event.clientX + 14, y: event.clientY + 14, title, detail })
  }

  function hideTooltip() {
    tooltip.isVisible = false
  }

  return { tooltip, showTooltip, hideTooltip }
}
