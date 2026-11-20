import { describe, expect, it } from 'vitest'
import { specialistSchema } from '../shared/schemas/specialistSchema'

describe('specialistSchema', () => {
  it('CP-41: con nombre, apellido y correo desordenados, los normaliza y deja cada marca una sola vez', () => {
    const specialist = specialistSchema.parse({
      name: '  maría josé ',
      lastName: 'DE LA fuente',
      email: ' Maria.Fuente@Example.COM ',
      brandIds: [3, 3, 5]
    })

    expect(specialist).toEqual({ name: 'María José', lastName: 'De la Fuente', email: 'maria.fuente@example.com', brandIds: [3, 5] })
  })

  it('CP-42: sin nombre ni apellido, pide ambos; sin marcas, deja la lista vacía', () => {
    const result = specialistSchema.safeParse({ name: ' ', lastName: '', email: 'ana@example.com' })

    expect(result.error?.issues.map(issue => issue.message)).toEqual(['Ingresa el nombre.', 'Ingresa el apellido.'])
    expect(specialistSchema.parse({ name: 'Ana', lastName: 'Rojas', email: 'ana@example.com' }).brandIds).toEqual([])
  })
})
