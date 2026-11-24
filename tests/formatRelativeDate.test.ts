import { describe, expect, it } from 'vitest'
import { formatRelativeDate } from '../app/utils/formatRelativeDate'

const TODAY = new Date(2026, 10, 24, 15, 30)

describe('formatRelativeDate', () => {
  it('CP-126: los datos de hoy y de ayer se muestran como "hoy" y "ayer"', () => {
    expect(formatRelativeDate('2026-11-24T00:00:00.000Z', TODAY)).toBe('hoy')
    expect(formatRelativeDate('2026-11-23T00:00:00.000Z', TODAY)).toBe('ayer')
  })

  it('CP-127: bajo 30 días cuenta días, luego meses y luego años', () => {
    expect(formatRelativeDate('2026-11-21T00:00:00.000Z', TODAY)).toBe('hace 3 días')
    expect(formatRelativeDate('2026-09-05T00:00:00.000Z', TODAY)).toBe('hace 2 meses')
    expect(formatRelativeDate('2025-10-01T00:00:00.000Z', TODAY)).toBe('el año pasado')
  })
})
