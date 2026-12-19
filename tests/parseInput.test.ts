import { describe, expect, it } from 'vitest'
import { parseInput } from '../server/utils/parseInput'
import { loginSchema } from '../shared/schemas/loginSchema'

describe('parseInput', () => {
  it('CP-195: con datos válidos los devuelve; con datos inválidos lanza un 400 con el mensaje y los campos, sin la estructura de Zod', () => {
    expect(parseInput(loginSchema, { email: 'ana@example.com', password: 'secreta' })).toMatchObject({ email: 'ana@example.com' })

    let error: unknown
    try {
      parseInput(loginSchema, { email: 'x', password: '' })
    } catch (thrown) {
      error = thrown
    }
    expect(error).toMatchObject({
      statusCode: 400,
      message: 'Ingresa un correo válido.',
      data: {
        message: 'Ingresa un correo válido.',
        fields: [
          { field: 'email', message: 'Ingresa un correo válido.' },
          { field: 'password', message: 'Ingresa tu contraseña.' }
        ]
      }
    })
    expect(JSON.stringify((error as { data: unknown }).data)).not.toMatch(/pattern|origin|code/)
  })
})
