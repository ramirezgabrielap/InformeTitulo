export function formatLongDate(date: Date): string {
  return capitalize(date
    .toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    .replace(',', ''))
}
