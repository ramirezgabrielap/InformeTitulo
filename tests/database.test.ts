import { afterEach, describe, expect, it } from 'vitest'
import type { PrismaClient } from '../server/generated/prisma/client'
import { createPrismaClient } from '../server/utils/database'

describe('createPrismaClient', () => {
  let prisma: PrismaClient

  afterEach(async () => {
    await prisma.$disconnect()
  })

  it('CP-01: con una base en memoria, al crear el cliente, las claves foráneas quedan activas', async () => {
    prisma = await createPrismaClient(':memory:')

    const [row] = await prisma.$queryRawUnsafe<{ foreign_keys: bigint }[]>('PRAGMA foreign_keys')

    expect(Number(row!.foreign_keys)).toBe(1)
  })
})
