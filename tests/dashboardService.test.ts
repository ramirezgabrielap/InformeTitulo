import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Administration, Authorization, PaymentType, PrismaClient } from '../server/generated/prisma/client'
import { getDashboardAlerts, getLatestDataDate, getUnauthorizedChanges, getUnauthorizedIndicator } from '../server/services/dashboard/dashboardService'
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

describe('getUnauthorizedChanges', () => {
  const LATEST = '2026-11-17'
  const PREVIOUS = '2026-11-03'

  async function addProduct(
    name: string,
    current: number | null,
    previous: number | null,
    administration: Administration = 'LICENSING',
    paymentType: PaymentType = 'PAID',
    authorization: Authorization = 'UNAUTHORIZED'
  ) {
    const brand = await prisma.brand.upsert({ where: { name: administration }, update: {}, create: { name: administration, administration } })
    const product = await prisma.product.create({ data: { name, brandId: brand.id, paymentType, authorization } })
    if (current !== null) await addUploadedInstallations(prisma, product.id, current, LATEST)
    if (previous !== null) await addUploadedInstallations(prisma, product.id, previous, PREVIOUS)
  }

  it('CP-135: solo compara Pago no autorizado de marcas Administra Licen, con top 5 al alza', async () => {
    for (let index = 1; index <= 6; index++) await addProduct(`Sube ${index}`, 100 + index, 100)
    await addProduct('Nuevo', 50, null)
    await addProduct('Autorizado', 900, 100, 'LICENSING', 'PAID', 'AUTHORIZED')
    await addProduct('Externa', 900, 100, 'EXTERNAL')
    await addProduct('Gratis', 900, 100, 'LICENSING', 'FREE')

    const changes = await getUnauthorizedChanges()

    expect(changes?.increases.total).toBe(7)
    expect(changes?.increases.rows.map(row => row.name)).toEqual(['Nuevo', 'Sube 6', 'Sube 5', 'Sube 4', 'Sube 3'])
  })

  it('CP-136: sin cambios trae los 5 con más instalaciones y el total', async () => {
    for (let index = 1; index <= 7; index++) await addProduct(`Igual ${index}`, index * 10, index * 10)
    await addProduct('Baja', 5, 50)

    const changes = await getUnauthorizedChanges()

    expect(changes?.unchanged.total).toBe(7)
    expect(changes?.unchanged.rows.map(row => row.current)).toEqual([70, 60, 50, 40, 30])
    expect(changes).not.toHaveProperty('decreases')
  })

  it('CP-137: sin carga anterior no hay comparación', async () => {
    await addProduct('Producto', 100, null)

    expect(await getUnauthorizedChanges()).toBeNull()
  })
})

describe('getUnauthorizedIndicator', () => {
  async function addLatestProduct(
    name: string,
    installations: number,
    paymentType: PaymentType | null,
    authorization: Authorization | null,
    administration: Administration = 'EXTERNAL'
  ) {
    const brand = await prisma.brand.upsert({ where: { name: administration }, update: {}, create: { name: administration, administration } })
    const product = await prisma.product.create({ data: { name, brandId: brand.id, paymentType, authorization } })
    await addUploadedInstallations(prisma, product.id, installations)
  }

  it('CP-143: usa todo el Pago de la última carga y deja fuera Free y pendientes', async () => {
    await addLatestProduct('No autorizado externa', 30, 'PAID', 'UNAUTHORIZED')
    await addLatestProduct('No autorizado Licen', 20, 'PAID', 'UNAUTHORIZED', 'LICENSING')
    await addLatestProduct('Autorizado', 150, 'PAID', 'AUTHORIZED')
    await addLatestProduct('Pendiente', 500, 'PAID', null)
    await addLatestProduct('Gratis no autorizado', 900, 'FREE', 'UNAUTHORIZED')

    expect(await getUnauthorizedIndicator()).toEqual({ unauthorized: 50, paid: 200, complianceMinimum: 90 })
  })

  it('CP-144: entrega el compliance mínimo vigente de Parámetros', async () => {
    await prisma.setting.update({ where: { key: 'complianceMinimum' }, data: { value: 80 } })

    expect((await getUnauthorizedIndicator()).complianceMinimum).toBe(80)
  })

  it('CP-145: sin cargas exitosas da 0 instalaciones', async () => {
    expect(await getUnauthorizedIndicator()).toEqual({ unauthorized: 0, paid: 0, complianceMinimum: 90 })
  })
})
