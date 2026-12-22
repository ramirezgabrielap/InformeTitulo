import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PaymentType, PrismaClient } from '../server/generated/prisma/client'
import { getSpecialistReport } from '../server/services/reports/specialistReportService'
import { deleteSpecialist } from '../server/services/specialists/specialistService'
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

async function createSpecialistId(name: string, lastName: string) {
  const specialist = await prisma.specialist.create({
    data: { name, lastName, email: `${name.toLowerCase()}@example.com` }
  })
  return specialist.id
}

async function createBrandRecord(name: string, specialistId: number, products: [PaymentType | null, number][] = []) {
  const brand = await prisma.brand.create({ data: { name, administration: 'LICENSING', specialistId } })
  for (const [index, [paymentType, installations]] of products.entries()) {
    const product = await prisma.product.create({ data: { name: `${name} ${index + 1}`, brandId: brand.id, paymentType } })
    await addUploadedInstallations(prisma, product.id, installations)
  }
}

describe('getSpecialistReport', () => {
  it('CP-85: suma marcas e instalaciones de Pago por especialista y ordena por más marcas', async () => {
    const ana = await createSpecialistId('Ana', 'Rojas')
    const bruno = await createSpecialistId('Bruno', 'Díaz')
    await createSpecialistId('Carla', 'Soto')
    await createBrandRecord('Nubetec', ana, [['PAID', 100], ['FREE', 500], [null, 50]])
    await createBrandRecord('Planilla', bruno, [['PAID', 40]])
    await createBrandRecord('Visor', bruno, [['PAID', 10], ['FREEMIUM', 70]])

    const report = await getSpecialistReport()

    expect(report.specialists.map(row => [row.name, row.brands, row.paidInstallations])).toEqual([
      ['Bruno', 2, 50],
      ['Ana', 1, 100],
      ['Carla', 0, 0]
    ])
    expect(report).toMatchObject({ withoutBrands: 1, totalBrands: 3, totalPaidInstallations: 150 })
  })

  it('CP-86: con la misma cantidad de marcas, ordena por nombre en español', async () => {
    await createSpecialistId('Óscar', 'Pérez')
    await createSpecialistId('Pablo', 'Mena')
    await createSpecialistId('Andrea', 'Lagos')

    const { specialists } = await getSpecialistReport()

    expect(specialists.map(row => row.name)).toEqual(['Andrea', 'Óscar', 'Pablo'])
  })

  it('CP-87: sin especialistas, entrega los totales en cero', async () => {
    const report = await getSpecialistReport()

    expect(report).toEqual({
      latestDate: null,
      withoutBrands: 0,
      totalBrands: 0,
      totalPaidInstallations: 0,
      specialists: [],
      withoutSpecialist: {
        licensingBrands: 0,
        externalBrands: 0,
        pendingBrands: 0,
        licensingPaidInstallations: 0,
        externalPaidInstallations: 0,
        pendingPaidInstallations: 0
      }
    })
  })

  it('CP-190: informa la fecha de la última carga exitosa, o null sin cargas', async () => {
    expect((await getSpecialistReport()).latestDate).toBeNull()
    const brand = await prisma.brand.create({ data: { name: 'Nubetec', administration: 'EXTERNAL' } })
    const product = await prisma.product.create({ data: { name: 'Visor', brandId: brand.id, paymentType: 'PAID' } })
    await addUploadedInstallations(prisma, product.id, 10, '2026-11-01')
    await addUploadedInstallations(prisma, product.id, 20, '2026-12-01', 'FAILED')

    const { latestDate } = await getSpecialistReport()

    expect(latestDate).toEqual(new Date('2026-11-01T00:00:00Z'))
  })

  it('CP-191: suma en Sin especialista las marcas externas y las pendientes con Pago, y las incluye en los totales', async () => {
    const ana = await createSpecialistId('Ana', 'Rojas')
    await createBrandRecord('Nubetec', ana, [['PAID', 100]])
    const addBrand = async (name: string, administration: 'EXTERNAL' | null, products: [PaymentType | null, number][]) => {
      const brand = await prisma.brand.create({ data: { name, administration } })
      for (const [index, [paymentType, installations]] of products.entries()) {
        const product = await prisma.product.create({ data: { name: `${name} ${index + 1}`, brandId: brand.id, paymentType } })
        await addUploadedInstallations(prisma, product.id, installations)
      }
    }
    await addBrand('Externa con Pago', 'EXTERNAL', [['PAID', 60]])
    await addBrand('Externa sin Pago', 'EXTERNAL', [['FREEMIUM', 30]])
    await addBrand('Pendiente con Pago', null, [['PAID', 25], [null, 5]])
    await addBrand('Pendiente sin clasificar', null, [[null, 80]])
    await addBrand('Gratuita', null, [['FREE', 500]])

    const report = await getSpecialistReport()

    expect(report.withoutSpecialist).toEqual({
      licensingBrands: 0,
      externalBrands: 2,
      pendingBrands: 1,
      licensingPaidInstallations: 0,
      externalPaidInstallations: 60,
      pendingPaidInstallations: 25
    })
    expect(report).toMatchObject({ totalBrands: 4, totalPaidInstallations: 185 })
  })

  it('CP-198: al eliminar al especialista, su marca Administra Licen pasa a Sin especialista y los totales no cambian', async () => {
    const ana = await createSpecialistId('Ana', 'Rojas')
    await createBrandRecord('Nubetec', ana, [['PAID', 180]])
    const before = await getSpecialistReport()

    await deleteSpecialist(ana)
    const after = await getSpecialistReport()

    expect(after.withoutSpecialist).toMatchObject({ licensingBrands: 1, licensingPaidInstallations: 180 })
    expect([before.totalBrands, before.totalPaidInstallations]).toEqual([1, 180])
    expect([after.totalBrands, after.totalPaidInstallations]).toEqual([1, 180])
  })
})
