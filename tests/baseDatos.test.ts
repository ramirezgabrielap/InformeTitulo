import { afterEach, describe, expect, it } from 'vitest'
import type { PrismaClient } from '../server/generated/prisma/client'
import { crearClientePrisma } from '../server/utils/baseDatos'

// Comprueba la base que usarán las demás pruebas del servidor (SQLite en memoria).
describe('crearClientePrisma', () => {
  let prisma: PrismaClient

  afterEach(async () => {
    await prisma.$disconnect()
  })

  it('CP-01: con una base en memoria, al crear el cliente, las claves foráneas quedan activas', async () => {
    prisma = await crearClientePrisma(':memory:')

    const [fila] = await prisma.$queryRawUnsafe<{ foreign_keys: bigint }[]>('PRAGMA foreign_keys')

    expect(Number(fila!.foreign_keys)).toBe(1)
  })
})
