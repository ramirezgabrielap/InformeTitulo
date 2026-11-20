export const CHART_TOOLTIP = {
  backgroundColor: '#18181B',
  borderWidth: 0,
  padding: [8, 10],
  textStyle: { color: '#FFFFFF', fontSize: 12, fontFamily: 'Inter, "Segoe UI", Arial, sans-serif' },
  extraCssText: 'box-shadow: 0 6px 16px rgba(0, 0, 0, .18); border-radius: 6px;'
}

export function formatTooltip(title: string, detail: string) {
  return `<b style="font-weight:600">${title}</b><br><span style="color:#A1A1AA">${detail}</span>`
}
