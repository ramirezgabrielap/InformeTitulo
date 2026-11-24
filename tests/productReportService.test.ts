import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Authorization, PaymentType, PrismaClient } from '../server/generated/prisma/client'
import { getProductReport } from '../server/services/reports/productReportService'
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

const LATEST = '2026-11-17'
const PREVIOUS = '2026-11-03'

async function createProductRecord(
  name: string,
  paymentType: PaymentType | null = 'PAID',
  authorization: Authorization | null = 'AUTHORIZED'
) {
  const brand = await prisma.brand.upsert({ where: { name: 'Nubetec' }, update: {}, create: { name: 'Nubetec' } })
  return prisma.product.create({ data: { name, brandId: brand.id, paymentType, authorization } })
}

async function addPaidProduct(name: string, current: number | null, previous: number | null) {
  const product = await createProductRecord(name)
  if (current !== null) await addUploadedInstallations(prisma, product.id, current, LATEST)
  if (previous !== null) await addUploadedInstallations(prisma, product.id, previous, PREVIOUS)
}

describe('getProductReport', () => {
  it('CP-128: sin cargas exitosas entrega todo en 0 y sin comparación', async () => {
    const report = await getProductReport()

    expect(report).toEqual({
      latestDate: null,
      previousDate: null,
      products: { total: 0, paid: 0 },
      installations: { total: 0, paid: 0 },
      topPaidProducts: [],
      changes: null
    })
  })

  it('CP-129: los totales usan la última foto y el Pago excluye los pendientes de clasificación', async () => {
    const paid = await createProductRecord('Pago autorizado')
    const free = await createProductRecord('Gratis', 'FREE')
    const pendingAuthorization = await createProductRecord('Pago sin autorización', 'PAID', null)
    const pendingType = await createProductRecord('Sin tipo', null)
    await addUploadedInstallations(prisma, paid.id, 100, LATEST)
    await addUploadedInstallations(prisma, free.id, 50, LATEST)
    await addUploadedInstallations(prisma, pendingAuthorization.id, 30, LATEST)
    await addUploadedInstallations(prisma, pendingType.id, 20, LATEST)
    await addUploadedInstallations(prisma, paid.id, 999, PREVIOUS)
    await addUploadedInstallations(prisma, paid.id, 7, '2026-11-24', 'DELETED')

    const report = await getProductReport()

    expect(report.latestDate).toEqual(new Date(`${LATEST}T00:00:00Z`))
    expect(report.products).toEqual({ total: 4, paid: 1 })
    expect(report.installations).toEqual({ total: 200, paid: 100 })
  })

  it('CP-130: el Top 15 trae solo productos de Pago, de mayor a menor y con su marca', async () => {
    for (let index = 1; index <= 17; index++) await addPaidProduct(`Producto ${index}`, index * 10, null)
    const free = await createProductRecord('Gratis', 'FREE')
    await addUploadedInstallations(prisma, free.id, 5000, LATEST)

    const { topPaidProducts } = await getProductReport()

    expect(topPaidProducts).toHaveLength(15)
    expect(topPaidProducts[0]).toEqual({ name: 'Producto 17', brand: 'Nubetec', installations: 170 })
    expect(topPaidProducts.at(-1)?.name).toBe('Producto 3')
  })

  it('CP-131: con una sola carga exitosa no hay comparación', async () => {
    await addPaidProduct('Producto', 100, null)

    const report = await getProductReport()

    expect(report.previousDate).toBeNull()
    expect(report.changes).toBeNull()
  })

  it('CP-132: separa al alza, a la baja y sin cambios, con nuevos y ausentes como 0', async () => {
    await addPaidProduct('Sube poco', 110, 100)
    await addPaidProduct('Sube mucho', 500, 100)
    await addPaidProduct('Nuevo', 300, null)
    await addPaidProduct('Baja poco', 90, 100)
    await addPaidProduct('Ausente', null, 400)
    await addPaidProduct('Igual chico', 50, 50)
    await addPaidProduct('Igual grande', 800, 800)

    const { changes, previousDate } = await getProductReport()

    expect(previousDate).toEqual(new Date(`${PREVIOUS}T00:00:00Z`))
    expect(changes?.increases.rows.map(row => row.name)).toEqual(['Sube mucho', 'Nuevo', 'Sube poco'])
    expect(changes?.increases.rows[1]).toEqual({ name: 'Nuevo', brand: 'Nubetec', previous: 0, current: 300 })
    expect(changes?.decreases.rows.map(row => row.name)).toEqual(['Ausente', 'Baja poco'])
    expect(changes?.decreases.rows[0]).toMatchObject({ previous: 400, current: 0 })
    expect(changes?.unchanged.rows.map(row => row.name)).toEqual(['Igual grande', 'Igual chico'])
  })

  it('CP-133: cada tabla muestra máximo 10 y cuenta el total en esa condición', async () => {
    for (let index = 1; index <= 12; index++) await addPaidProduct(`Sube ${index}`, 100 + index, 100)
    const free = await createProductRecord('Gratis sube', 'FREE')
    await addUploadedInstallations(prisma, free.id, 900, LATEST)
    await addUploadedInstallations(prisma, free.id, 1, PREVIOUS)

    const { changes } = await getProductReport()

    expect(changes?.increases.total).toBe(12)
    expect(changes?.increases.rows).toHaveLength(10)
    expect(changes?.increases.rows[0]?.name).toBe('Sube 12')
  })

  it('CP-134: la carga anterior es la exitosa con la fecha de datos previa, sin contar las eliminadas', async () => {
    const product = await createProductRecord('Producto')
    await addUploadedInstallations(prisma, product.id, 100, LATEST)
    await addUploadedInstallations(prisma, product.id, 100, '2026-11-01')
    await addUploadedInstallations(prisma, product.id, 5, '2026-11-10', 'DELETED')

    const { previousDate, changes } = await getProductReport()

    expect(previousDate).toEqual(new Date('2026-11-01T00:00:00Z'))
    expect(changes?.unchanged.total).toBe(1)
  })
})
