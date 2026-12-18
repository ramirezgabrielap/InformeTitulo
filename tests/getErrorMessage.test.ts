import { describe, expect, it } from 'vitest'
import { getErrorMessage } from '../app/utils/getErrorMessage'

describe('getErrorMessage', () => {
  it('CP-193: muestra el mensaje propio de un error 4xx; un error 500 o sin mensaje muestra el genérico', () => {
    expect(getErrorMessage({ statusCode: 409, data: { message: 'Ya existe una marca con ese nombre.' } })).toBe('Ya existe una marca con ese nombre.')
    expect(getErrorMessage({ statusCode: 500, data: { message: 'Server Error' } })).toBe('Ocurrió un error. Intenta de nuevo.')
    expect(getErrorMessage(new Error('fetch failed'))).toBe('Ocurrió un error. Intenta de nuevo.')
  })
})
