export function formatLongDate(date: Date): string {
  const text = date
    .toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    .replace(',', '')
  return text.charAt(0).toUpperCase() + text.slice(1)
}
