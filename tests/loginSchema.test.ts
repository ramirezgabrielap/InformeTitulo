import { describe, expect, it } from 'vitest'
import { loginSchema } from '../shared/schemas/loginSchema'

function messagesOf(input: unknown) {
  const result = loginSchema.safeParse(input)
  return result.success ? [] : result.error.issues.map(issue => issue.message)
}

describe('loginSchema', () => {
  it('CP-05: con un correo con mayúsculas y espacios, lo deja en minúsculas y sin espacios', () => {
    const result = loginSchema.parse({ email: '  Usuaria@Example.COM ', password: 'x' })

    expect(result.email).toBe('usuaria@example.com')
  })

  it('CP-06: con los campos vacíos, pide el correo y la contraseña', () => {
    expect(messagesOf({ email: '', password: '' })).toEqual(['Ingresa tu correo.', 'Ingresa tu contraseña.'])
  })

  it('CP-07: con un correo mal escrito, avisa que no es válido', () => {
    expect(messagesOf({ email: 'usuaria@', password: 'x' })).toEqual(['Ingresa un correo válido.'])
  })
})
