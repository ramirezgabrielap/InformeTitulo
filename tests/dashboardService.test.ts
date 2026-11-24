import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PrismaClient } from '../server/generated/prisma/client'
import { getDashboardAlerts } from '../server/services/dashboard/dashboardService'
import { createTestDatabase } from './helpers/createTestDatabase'

let prisma: PrismaClient

vi.mock('../server/utils/database', async (importOriginal) => {
  const original = await importOriginal<typeof import('../server/utils/database')>()
  return { ...original, getPrisma: () => Promise.resolve(prisma) }
})

beforeEach(async () => {
  await prisma?.$disconnect()
  prisma = await createTestDatabase()
})

afterAll(async () => {
  await prisma.$disconnect()
})

describe('getDashboardAlerts', () => {
  it('CP-120: cuenta como pendientes los productos sin tipo de pago o sin autorización', async () => {
    const brand = await prisma.brand.create({ data: { name: 'Nubetec', administration: 'EXTERNAL' } })
    await prisma.product.createMany({
      data: [
        { name: 'Clasificado', brandId: brand.id, paymentType: 'PAID', authorization: 'AUTHORIZED' },
        { name: 'Sin nada', brandId: brand.id },
        { name: 'Sin autorización', brandId: brand.id, paymentType: 'FREE' },
        { name: 'Sin tipo de pago', brandId: brand.id, authorization: 'UNAUTHORIZED' }
      ]
    })

    expect(await getDashboardAlerts()).toEqual({ pendingProducts: 3 })
  })

  it('CP-121: sin productos, no hay pendientes', async () => {
    expect(await getDashboardAlerts()).toEqual({ pendingProducts: 0 })
  })
})
