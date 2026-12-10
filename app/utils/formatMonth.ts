const MONTH_NAMES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
]

export function splitMonth(month: string) {
  const [year, monthNumber] = month.split('-').map(Number) as [number, number]
  return { year, monthNumber }
}

export function getMonthName(monthNumber: number): string {
  return MONTH_NAMES[monthNumber - 1] ?? ''
}

export function formatMonth(month: string): string {
  const { year, monthNumber } = splitMonth(month)
  return `${getMonthName(monthNumber)} ${year}`
}

export function formatShortMonth(month: string): string {
  const { year, monthNumber } = splitMonth(month)
  return `${getMonthName(monthNumber).slice(0, 3)} ${String(year).slice(2)}`
}
