export function formatNumber(value: number, decimals = 0): string {
  return value.toLocaleString('es-CL', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
}
