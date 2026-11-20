export function formatNumber(value: number, decimals = 0): string {
  return value.toLocaleString('es-CL', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
}

export function formatPercent(part: number, total: number): string {
  return `${formatNumber(total ? (part / total) * 100 : 0, 1)} %`
}
