import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Administration, PaymentType, PrismaClient } from '../server/generated/prisma/client'
import { getBrandReport } from '../server/services/reports/brandReportService'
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

interface ProductData {
  paymentType: PaymentType | null
  installations: number
}

async function createBrandRecord(
  name: string,
  products: ProductData[] = [],
  administration: Administration | null = 'EXTERNAL',
  hasSpecialist = false
) {
  const specialist = hasSpecialist
    ? await prisma.specialist.create({ data: { name: 'Ana', lastName: 'Rojas', email: `${name}@example.com` } })
    : null
  const brand = await prisma.brand.create({ data: { name, administration, specialistId: specialist?.id } })
  for (const [index, { paymentType, installations }] of products.entries()) {
    const product = await prisma.product.create({ data: { name: `${name} producto ${index + 1}`, brandId: brand.id, paymentType } })
    await addUploadedInstallations(prisma, product.id, installations)
  }
}

describe('getBrandReport', () => {
  it('CP-90: el top usa la última carga exitosa por fecha de datos', async () => {
    await createBrandRecord('Nubetec', [{ paymentType: 'PAID', installations: 300 }])
    const product = await prisma.product.findFirstOrThrow()
    await addUploadedInstallations(prisma, product.id, 900, '2026-11-01')
    await addUploadedInstallations(prisma, product.id, 50, '2026-11-25', 'DELETED')

    const { topPaidBrands } = await getBrandReport()

    expect(topPaidBrands).toEqual([{ name: 'Nubetec', administration: 'EXTERNAL', installations: 300 }])
  })

  it('CP-81: cuenta las marcas por administración y las no gratuitas sin especialista', async () => {
    await createBrandRecord('Licen', [{ paymentType: 'PAID', installations: 10 }], 'LICENSING', true)
    await createBrandRecord('Externa con especialista', [{ paymentType: 'FREEMIUM', installations: 5 }], 'EXTERNAL', true)
    await createBrandRecord('Externa sin especialista', [{ paymentType: 'INCLUDED', installations: 5 }])
    await createBrandRecord('Sin productos')
    await createBrandRecord('Gratuita', [{ paymentType: 'FREE', installations: 99 }])

    const report = await getBrandReport()

    expect(report).toMatchObject({ brands: 5, licensing: 1, external: 3, free: 1, withoutSpecialist: 2 })
  })

  it('CP-149: deja fuera del reporte las marcas pendientes de clasificación', async () => {
    await createBrandRecord('Licen', [{ paymentType: 'PAID', installations: 10 }], 'LICENSING', true)
    await createBrandRecord('Externa', [{ paymentType: 'PAID', installations: 20 }])
    await createBrandRecord('Gratuita', [{ paymentType: 'FREE', installations: 99 }], null)
    await createBrandRecord('Pendiente', [{ paymentType: 'PAID', installations: 30 }], null)

    const report = await getBrandReport()

    expect(report).toMatchObject({ brands: 3, licensing: 1, external: 1, free: 1, withoutSpecialist: 1 })
    expect(report.topPaidBrands.map(brand => brand.name)).toEqual(['Externa', 'Licen'])
  })

  it('CP-206: de las marcas sin especialista, cuenta las que tienen algún producto de Pago', async () => {
    await createBrandRecord('Licen', [{ paymentType: 'PAID', installations: 10 }], 'LICENSING', true)
    await createBrandRecord('Externa mixta', [{ paymentType: 'FREE', installations: 5 }, { paymentType: 'PAID', installations: 5 }])
    await createBrandRecord('Externa sin Pago', [{ paymentType: 'FREEMIUM', installations: 5 }])
    await createBrandRecord('Pendiente', [{ paymentType: 'PAID', installations: 30 }], null)
    await prisma.product.create({ data: { name: 'Fuera de la carga', paymentType: 'PAID', brand: { create: { name: 'Externa sin instalaciones', administration: 'EXTERNAL' } } } })

    const report = await getBrandReport()

    expect(report).toMatchObject({ withoutSpecialist: 3, paidWithoutSpecialist: 2 })
  })

  it('CP-82: el top suma solo instalaciones de Pago y deja fuera las marcas sin Pago', async () => {
    await createBrandRecord('Nubetec', [
      { paymentType: 'PAID', installations: 300 },
      { paymentType: 'PAID', installations: 200 },
      { paymentType: 'FREE', installations: 1000 },
      { paymentType: null, installations: 1000 }
    ], 'LICENSING', true)
    await createBrandRecord('Planilla', [{ paymentType: 'PAID', installations: 700 }])
    await createBrandRecord('Visor', [{ paymentType: 'FREEMIUM', installations: 900 }])

    const { topPaidBrands } = await getBrandReport()

    expect(topPaidBrands).toEqual([
      { name: 'Planilla', administration: 'EXTERNAL', installations: 700 },
      { name: 'Nubetec', administration: 'LICENSING', installations: 500 }
    ])
  })

  it('CP-83: con 12 marcas de Pago, entrega las 10 con más instalaciones y desempata por nombre', async () => {
    for (let index = 1; index <= 11; index++) {
      await createBrandRecord(`Marca ${String(index).padStart(2, '0')}`, [{ paymentType: 'PAID', installations: index * 10 }])
    }
    await createBrandRecord('Ápice', [{ paymentType: 'PAID', installations: 110 }])

    const { topPaidBrands } = await getBrandReport()

    expect(topPaidBrands).toHaveLength(10)
    expect(topPaidBrands.slice(0, 3).map(brand => brand.name)).toEqual(['Ápice', 'Marca 11', 'Marca 10'])
    expect(topPaidBrands.at(-1)?.name).toBe('Marca 03')
  })

  it('CP-84: sin marcas, entrega todo en cero y el top vacío', async () => {
    const report = await getBrandReport()

    expect(report).toEqual({ latestDate: null, brands: 0, licensing: 0, external: 0, free: 0, withoutSpecialist: 0, paidWithoutSpecialist: 0, topPaidBrands: [] })
  })

  it('CP-189: informa la fecha de la última carga exitosa, o null sin cargas', async () => {
    expect((await getBrandReport()).latestDate).toBeNull()
    await createBrandRecord('Nubetec', [{ paymentType: 'PAID', installations: 300 }])
    const product = await prisma.product.findFirstOrThrow()
    await addUploadedInstallations(prisma, product.id, 900, '2026-11-01')
    await addUploadedInstallations(prisma, product.id, 50, '2026-11-25', 'DELETED')

    const { latestDate } = await getBrandReport()

    expect(latestDate).toEqual(new Date('2026-11-17T00:00:00Z'))
  })
})
