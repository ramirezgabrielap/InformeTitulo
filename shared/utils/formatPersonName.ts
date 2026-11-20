const LOWERCASE_PARTICLES = new Set(['de', 'del', 'la', 'las', 'los', 'y'])

export function formatPersonName(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((word, index) => {
      const lower = word.toLocaleLowerCase('es')
      if (index > 0 && LOWERCASE_PARTICLES.has(lower)) return lower
      return lower.charAt(0).toLocaleUpperCase('es') + lower.slice(1)
    })
    .join(' ')
}
