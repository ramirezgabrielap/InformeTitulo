function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

export function matchesSearch(query: string, ...fields: string[]): boolean {
  const normalizedQuery = normalize(query.trim())
  return !normalizedQuery || fields.some(field => normalize(field).includes(normalizedQuery))
}
