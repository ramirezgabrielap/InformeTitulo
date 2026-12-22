import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { PrismaClient } from '../server/generated/prisma/client'
import { authenticate, isExistingUser } from '../server/services/auth/authService'
import { passwordHasher } from '../server/utils/passwordHasher'
import { createTestDatabase } from './helpers/createTestDatabase'

let prisma: PrismaClient

vi.mock('../server/utils/database', async (importOriginal) => {
  const original = await importOriginal<typeof import('../server/utils/database')>()
  return { ...original, getPrisma: () => Promise.resolve(prisma) }
})

beforeAll(async () => {
  prisma = await createTestDatabase()
  await prisma.user.create({
    data: {
      name: 'Usuaria Prueba',
      email: 'usuaria@example.com',
      passwordHash: await passwordHasher.make('clave-correcta'),
      isAdmin: true
    }
  })
})

afterAll(async () => {
  await prisma.$disconnect()
})

describe('authenticate', () => {
  it('CP-02: con correo y contraseña correctos, devuelve la usuaria sin su contraseña', async () => {
    const user = await authenticate({ email: 'usuaria@example.com', password: 'clave-correcta' })

    expect(user).toEqual({ id: expect.any(Number), name: 'Usuaria Prueba', email: 'usuaria@example.com', isAdmin: true })
  })

  it('CP-03: con contraseña incorrecta, no autentica', async () => {
    const user = await authenticate({ email: 'usuaria@example.com', password: 'otra-clave' })

    expect(user).toBeNull()
  })

  it('CP-04: con un correo que no existe, no autentica', async () => {
    const user = await authenticate({ email: 'nadie@example.com', password: 'clave-correcta' })

    expect(user).toBeNull()
  })
})

describe('isExistingUser', () => {
  it('CP-204: reconoce a un usuario registrado y deja de reconocerlo cuando se elimina', async () => {
    const { id } = await prisma.user.create({ data: { name: 'Carla', email: 'carla@example.com', passwordHash: 'hash' } })
    expect(await isExistingUser(id)).toBe(true)

    await prisma.user.delete({ where: { id } })

    expect(await isExistingUser(id)).toBe(false)
  })
})
