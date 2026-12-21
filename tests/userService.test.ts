import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PrismaClient } from '../server/generated/prisma/client'
import type { ServiceError } from '../server/services/serviceError'
import { createFirstAdmin, createUser, deleteUser, getUsers, updateUser } from '../server/services/users/userService'
import { passwordHasher } from '../server/utils/passwordHasher'
import { createTestDatabase } from './helpers/createTestDatabase'

let prisma: PrismaClient
let adminId: number
let basicUserId: number

vi.mock('../server/utils/database', async (importOriginal) => {
  const original = await importOriginal<typeof import('../server/utils/database')>()
  return { ...original, getPrisma: () => Promise.resolve(prisma) }
})

beforeEach(async () => {
  await prisma?.$disconnect()
  prisma = await createTestDatabase()
  const passwordHash = await passwordHasher.make('clave1234')
  adminId = (await prisma.user.create({ data: { name: 'Admin', email: 'admin@example.com', passwordHash, isAdmin: true } })).id
  basicUserId = (await prisma.user.create({ data: { name: 'Básica', email: 'basica@example.com', passwordHash } })).id
})

afterAll(async () => {
  await prisma.$disconnect()
})

function expectServiceError(promise: Promise<unknown>, reason: ServiceError['reason']) {
  return expect(promise).rejects.toMatchObject({ reason })
}

describe('getUsers', () => {
  it('CP-26: con nombres con acentos y minúsculas, los ordena alfabéticamente en español', async () => {
    const passwordHash = 'hash'
    await prisma.user.createMany({
      data: [
        { name: 'Zoe Paz', email: 'zoe@example.com', passwordHash },
        { name: 'Álvaro Soto', email: 'alvaro@example.com', passwordHash },
        { name: 'beatriz Ruiz', email: 'beatriz@example.com', passwordHash }
      ]
    })

    expect((await getUsers()).map(user => user.name))
      .toEqual(['Admin', 'Álvaro Soto', 'Básica', 'beatriz Ruiz', 'Zoe Paz'])
  })
})

describe('createFirstAdmin', () => {
  const firstAdmin = { name: 'Primera', email: 'primera@example.com', password: 'clave5678', passwordConfirmation: 'clave5678' }

  it('CP-196: con la base sin administradores, crea la administradora con la contraseña en hash', async () => {
    await prisma.user.deleteMany()

    const admin = await createFirstAdmin(firstAdmin)

    const saved = await prisma.user.findUniqueOrThrow({ where: { id: admin.id } })
    expect(saved.isAdmin).toBe(true)
    expect(await passwordHasher.verify(saved.passwordHash, 'clave5678')).toBe(true)
  })

  it('CP-197: si ya existe un administrador, no crea otro', async () => {
    await expectServiceError(createFirstAdmin(firstAdmin), 'adminExists')
    expect(await prisma.user.count()).toBe(2)
  })
})

describe('createUser', () => {
  it('CP-08: con datos válidos, crea un usuario básico con la contraseña en hash', async () => {
    const user = await createUser({ name: 'Nueva', email: 'nueva@example.com', password: 'clave5678', passwordConfirmation: 'clave5678' })

    const saved = await prisma.user.findUniqueOrThrow({ where: { id: user.id } })
    expect(user).toEqual({ id: expect.any(Number), name: 'Nueva', email: 'nueva@example.com', isAdmin: false })
    expect(saved.passwordHash).not.toBe('clave5678')
    expect(await passwordHasher.verify(saved.passwordHash, 'clave5678')).toBe(true)
  })

  it('CP-09: con un correo que ya existe, no crea el usuario', async () => {
    await expectServiceError(
      createUser({ name: 'Otra', email: 'basica@example.com', password: 'clave5678', passwordConfirmation: 'clave5678' }),
      'emailInUse'
    )
  })
})

describe('updateUser', () => {
  it('CP-10: con un usuario básico y contraseña nueva, cambia sus datos y su contraseña', async () => {
    await updateUser(basicUserId, { name: 'Básica Editada', email: 'editada@example.com', password: 'nueva1234', passwordConfirmation: 'nueva1234' })

    const saved = await prisma.user.findUniqueOrThrow({ where: { id: basicUserId } })
    expect(saved.name).toBe('Básica Editada')
    expect(saved.email).toBe('editada@example.com')
    expect(await passwordHasher.verify(saved.passwordHash, 'nueva1234')).toBe(true)
  })

  it('CP-11: sin contraseña nueva, mantiene la contraseña actual', async () => {
    await updateUser(basicUserId, { name: 'Básica', email: 'basica@example.com' })

    const saved = await prisma.user.findUniqueOrThrow({ where: { id: basicUserId } })
    expect(await passwordHasher.verify(saved.passwordHash, 'clave1234')).toBe(true)
  })

  it('CP-12: con un administrador, no permite editarlo', async () => {
    await expectServiceError(updateUser(adminId, { name: 'Otro nombre', email: 'admin@example.com' }), 'protected')
  })

  it('CP-13: con el correo de otro usuario, no lo cambia', async () => {
    await expectServiceError(updateUser(basicUserId, { name: 'Básica', email: 'admin@example.com' }), 'emailInUse')
  })

  it('CP-14: con un usuario que no existe, avisa que no existe', async () => {
    await expectServiceError(updateUser(9999, { name: 'Nadie', email: 'nadie@example.com' }), 'notFound')
  })
})

describe('deleteUser', () => {
  it('CP-15: con un usuario básico, lo elimina', async () => {
    await deleteUser(basicUserId)

    expect((await getUsers()).map(user => user.id)).toEqual([adminId])
  })

  it('CP-16: con un administrador, no permite eliminarlo', async () => {
    await expectServiceError(deleteUser(adminId), 'protected')
    expect(await prisma.user.count()).toBe(2)
  })

  it('CP-150: con un usuario que tiene cargas, no permite eliminarlo', async () => {
    await prisma.dataUpload.create({
      data: { dataDate: new Date('2026-11-17T00:00:00Z'), fileName: 'prueba.csv', fileHash: 'hash', status: 'FAILED', userId: basicUserId }
    })

    await expectServiceError(deleteUser(basicUserId), 'hasUploads')
    expect(await prisma.user.count()).toBe(2)
  })
})
