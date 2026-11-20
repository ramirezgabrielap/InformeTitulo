export function compareSpanish(a: string, b: string) {
  return a.localeCompare(b, 'es', { sensitivity: 'base' })
}
