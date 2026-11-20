import { describe, expect, it } from 'vitest'
import { getPageItems } from '../app/utils/getPageItems'
import { matchesSearch } from '../app/utils/matchesSearch'

describe('getPageItems', () => {
  it('CP-43: con 5 páginas, las muestra todas sin puntos suspensivos', () => {
    expect(getPageItems(3, 5)).toEqual([1, 2, 3, 4, 5])
  })

  it('CP-44: con 10 páginas, muestra la primera, la última y las vecinas de la actual, con … en los saltos', () => {
    expect(getPageItems(1, 10)).toEqual([1, 2, 3, 4, 5, null, 10])
    expect(getPageItems(5, 10)).toEqual([1, null, 4, 5, 6, null, 10])
    expect(getPageItems(10, 10)).toEqual([1, null, 6, 7, 8, 9, 10])
  })
})

describe('matchesSearch', () => {
  it('CP-45: busca sin distinguir mayúsculas ni acentos en cualquiera de los campos; sin texto, todo coincide', () => {
    expect(matchesSearch('alvaro', 'Álvaro Soto', 'asoto@example.com')).toBe(true)
    expect(matchesSearch('  EXAMPLE ', 'Ana Rojas', 'ana@example.com')).toBe(true)
    expect(matchesSearch('pérez', 'Ana Rojas', 'ana@example.com')).toBe(false)
    expect(matchesSearch('   ', 'Ana Rojas')).toBe(true)
  })
})
