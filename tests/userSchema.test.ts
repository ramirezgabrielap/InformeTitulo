import { describe, expect, it } from 'vitest'
import { createUserSchema, updateUserSchema } from '../shared/schemas/userSchema'

const validUser = { name: 'Nueva', email: 'nueva@example.com', password: 'clave1234', passwordConfirmation: 'clave1234' }

function messagesOf(schema: typeof createUserSchema | typeof updateUserSchema, input: unknown) {
  const result = schema.safeParse(input)
  return result.success ? [] : result.error.issues.map(issue => issue.message)
}

describe('reglas de contraseña', () => {
  it('CP-17: con menos de 8 caracteres, la rechaza', () => {
    expect(messagesOf(createUserSchema, { ...validUser, password: 'abc123', passwordConfirmation: 'abc123' }))
      .toEqual(['Debe tener al menos 8 caracteres.'])
  })

  it('CP-18: sin números, la rechaza', () => {
    expect(messagesOf(createUserSchema, { ...validUser, password: 'solotexto', passwordConfirmation: 'solotexto' }))
      .toEqual(['Debe tener al menos un número.'])
  })

  it('CP-19: sin letras, la rechaza', () => {
    expect(messagesOf(createUserSchema, { ...validUser, password: '12345678', passwordConfirmation: '12345678' }))
      .toEqual(['Debe tener al menos una letra.'])
  })

  it('CP-20: con una confirmación distinta, avisa que no coinciden', () => {
    expect(messagesOf(createUserSchema, { ...validUser, passwordConfirmation: 'otra1234' }))
      .toEqual(['Las contraseñas no coinciden.'])
  })

  it('CP-21: al editar sin contraseña, acepta solo nombre y correo', () => {
    expect(messagesOf(updateUserSchema, { name: 'Nueva', email: 'nueva@example.com' })).toEqual([])
  })
})
