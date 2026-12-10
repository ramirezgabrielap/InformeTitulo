export function toMonthKey(date: Date) {
  return date.toISOString().slice(0, 7)
}

export function shiftMonthKey(month: string, offset: number) {
  const [year, monthNumber] = month.split('-').map(Number) as [number, number]
  return toMonthKey(new Date(Date.UTC(year, monthNumber - 1 + offset, 1)))
}

export function getCurrentMonthKey(today = new Date()) {
  return toMonthKey(new Date(Date.UTC(today.getFullYear(), today.getMonth(), 1)))
}
