import { describe, expect, it } from 'vitest'
import { parseWholeNumber } from '../shared/utils/parseWholeNumber'

describe('parseWholeNumber', () => {
  it('CP-192: acepta solo dígitos; notación científica, hexadecimal, decimales, signos y vacío quedan inválidos', () => {
    expect(parseWholeNumber('85')).toBe(85)
    expect(parseWholeNumber(' 100 ')).toBe(100)
    for (const text of ['1e2', '0x64', '85.5', '-5', '+5', '', '   ', '8 5'])
      expect(parseWholeNumber(text)).toBeNaN()
  })
})
