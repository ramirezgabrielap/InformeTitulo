import { describe, expect, it } from 'vitest'
import { formatPersonName } from '../shared/utils/formatPersonName'
import { createUserSchema } from '../shared/schemas/userSchema'

describe('formatPersonName', () => {
  it('CP-22: con un nombre en minúsculas, pone mayúscula inicial en cada palabra', () => {
    expect(formatPersonName('juan dinamarca')).toBe('Juan Dinamarca')
  })

  it('CP-23: con mayúsculas, espacios de más y acentos, lo deja ordenado', () => {
    expect(formatPersonName('  ÁLVARO   ñuñez  ')).toBe('Álvaro Ñuñez')
  })

  it('CP-24: con partículas de apellido, las deja en minúscula salvo al inicio', () => {
    expect(formatPersonName('maría DE LA fuente y del río')).toBe('María de la Fuente y del Río')
    expect(formatPersonName('de la cruz')).toBe('De la Cruz')
  })

  it('CP-25: al crear un usuario, el esquema guarda el nombre formateado', () => {
    const user = createUserSchema.parse({ name: 'juan dinamarca', email: 'j@example.com', password: 'clave1234', passwordConfirmation: 'clave1234' })

    expect(user.name).toBe('Juan Dinamarca')
  })

  it('CP-188: con una sigla, la respeta salvo que todo el nombre venga en mayúsculas', () => {
    expect(formatPersonName('temporal QA')).toBe('Temporal QA')
    expect(formatPersonName('soporte TI de la sede')).toBe('Soporte TI de la Sede')
    expect(formatPersonName('ANA PÉREZ')).toBe('Ana Pérez')
  })
})
