import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PrismaClient } from '../server/generated/prisma/client'
import { getDashboardAlerts, getLatestDataDate } from '../server/services/dashboard/dashboardService'
import { addUploadedInstallations } from './helpers/addUploadedInstallations'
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

async function createBrand(name: string, paymentType: 'FREE' | 'PAID', specialistId?: number) {
  const brand = await prisma.brand.create({ data: { name, administration: 'EXTERNAL', specialistId } })
  await prisma.product.create({ data: { name: `${name} producto`, brandId: brand.id, paymentType, authorization: 'AUTHORIZED' } })
}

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

    expect((await getDashboardAlerts()).pendingProducts).toBe(3)
  })

  it('CP-121: sin datos, todas las alertas quedan en 0', async () => {
    expect(await getDashboardAlerts()).toEqual({ brandsWithoutSpecialist: 0, specialistsWithoutBrands: 0, pendingProducts: 0 })
  })

  it('CP-122: marcas sin especialista cuenta solo las no gratuitas', async () => {
    const specialist = await prisma.specialist.create({ data: { name: 'Ana', lastName: 'Soto', email: 'ana@test.cl' } })
    await createBrand('Con especialista', 'PAID', specialist.id)
    await createBrand('De pago sin especialista', 'PAID')
    await createBrand('Gratuita', 'FREE')

    expect((await getDashboardAlerts()).brandsWithoutSpecialist).toBe(1)
  })

  it('CP-123: especialistas sin marcas cuenta los que no tienen ninguna marca asignada', async () => {
    const withBrand = await prisma.specialist.create({ data: { name: 'Ana', lastName: 'Soto', email: 'ana@test.cl' } })
    await prisma.specialist.create({ data: { name: 'Luis', lastName: 'Rojas', email: 'luis@test.cl' } })
    await prisma.specialist.create({ data: { name: 'Eva', lastName: 'Díaz', email: 'eva@test.cl' } })
    await createBrand('Nubetec', 'PAID', withBrand.id)

    expect((await getDashboardAlerts()).specialistsWithoutBrands).toBe(2)
  })
})

describe('getLatestDataDate', () => {
  it('CP-124: entrega la fecha de los datos más reciente entre las cargas exitosas, no la última subida', async () => {
    const brand = await prisma.brand.create({ data: { name: 'Nubetec', administration: 'EXTERNAL' } })
    const product = await prisma.product.create({ data: { name: 'Visor', brandId: brand.id } })
    await addUploadedInstallations(prisma, product.id, 5, '2026-11-21')
    await addUploadedInstallations(prisma, product.id, 5, '2026-11-03')
    await addUploadedInstallations(prisma, product.id, 5, '2026-11-24', 'FAILED')

    expect(await getLatestDataDate()).toEqual({ dataDate: new Date('2026-11-21T00:00:00Z') })
  })

  it('CP-125: sin cargas exitosas, la fecha viene vacía', async () => {
    expect(await getLatestDataDate()).toEqual({ dataDate: null })
  })
})
