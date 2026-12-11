const LOWERCASE_PARTICLES = new Set(['de', 'del', 'la', 'las', 'los', 'y'])
const ACRONYM_PATTERN = /^\p{Lu}{2,3}$/u

export function formatPersonName(name: string): string {
  const words = name.trim().split(/\s+/)
  const hasLowercase = /\p{Ll}/u.test(name)
  return words
    .map((word, index) => {
      const lower = word.toLocaleLowerCase('es')
      if (index > 0 && LOWERCASE_PARTICLES.has(lower)) return lower
      if (hasLowercase && ACRONYM_PATTERN.test(word) && !LOWERCASE_PARTICLES.has(lower)) return word
      return lower.charAt(0).toLocaleUpperCase('es') + lower.slice(1)
    })
    .join(' ')
}
