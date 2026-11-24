const relativeFormat = new Intl.RelativeTimeFormat('es', { numeric: 'auto' })

export function formatRelativeDate(dataDate: string | Date, today = new Date()): string {
  const date = new Date(dataDate)
  const dayOfData = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  const dayOfToday = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  const days = Math.round((dayOfToday - dayOfData) / 86_400_000)
  if (days < 30) return relativeFormat.format(-days, 'day')
  const months = Math.floor(days / 30)
  if (months < 12) return relativeFormat.format(-months, 'month')
  return relativeFormat.format(-Math.floor(days / 365), 'year')
}
