import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Authorization, PaymentType, PrismaClient } from '../server/generated/prisma/client'
import { getCommitteeMonths, getCommitteeReport } from '../server/services/reports/committeeReportService'
import { addUploadedInstallations } from './helpers/addUploadedInstallations'
import { createTestDatabase } from './helpers/createTestDatabase'

let prisma: PrismaClient

vi.mock('../server/utils/database', async (importOriginal) => {
  const original = await importOriginal<typeof import('../server/utils/database')>()
  return { ...original, getPrisma: () => Promise.resolve(prisma) }
})

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 9))
  await prisma?.$disconnect()
  prisma = await createTestDatabase()
})

afterEach(() => {
  vi.useRealTimers()
})

afterAll(async () => {
  await prisma.$disconnect()
})

const OCTOBER = '2026-10-28'
const NOVEMBER = '2026-11-27'

async function addProduct(
  name: string,
  brand: string,
  installations: Record<string, number>,
  paymentType: PaymentType | null = 'PAID',
  authorization: Authorization | null = 'UNAUTHORIZED'
) {
  const { id: brandId } = await prisma.brand.upsert({ where: { name: brand }, update: {}, create: { name: brand } })
  const product = await prisma.product.create({ data: { name, brandId, paymentType, authorization } })
  for (const [dataDate, count] of Object.entries(installations)) await addUploadedInstallations(prisma, product.id, count, dataDate)
}

async function addOctoberAndNovember() {
  await addProduct('Visor', 'Nubetec', { [OCTOBER]: 100, [NOVEMBER]: 150 })
  await addProduct('Visor Licenciado', 'Nubetec', { [OCTOBER]: 900, [NOVEMBER]: 850 }, 'PAID', 'AUTHORIZED')
  await addProduct('Orbis Studio', 'Orbisoft', { [OCTOBER]: 50 })
  await addProduct('Orbis Sync', 'Orbisoft', { [NOVEMBER]: 50 })
  await addProduct('Lector', 'Libresoft', { [NOVEMBER]: 300 }, 'FREE', 'AUTHORIZED')
  await addProduct('Sin clasificar', 'Nubetec', { [NOVEMBER]: 999 }, 'PAID', null)
}

describe('getCommitteeMonths', () => {
  it('CP-158: lista los meses con cierre, del más nuevo al más antiguo, y solo el mes en curso es preliminar', async () => {
    await addProduct('Visor', 'Nubetec', { [NOVEMBER]: 10, '2026-12-02': 12 })

    expect(await getCommitteeMonths()).toEqual([
      { month: '2026-12', isPreliminary: true },
      { month: '2026-11', isPreliminary: false }
    ])
  })
})

describe('getCommitteeReport', () => {
  it('CP-159: sin cierres no hay reporte, y un mes sin cierre responde que no existe', async () => {
    expect(await getCommitteeReport()).toBeNull()

    await addProduct('Visor', 'Nubetec', { [NOVEMBER]: 10 })

    await expect(getCommitteeReport('2026-08')).rejects.toMatchObject({ reason: 'notFound' })
  })

  it('CP-160: sin mes elegido usa el último cierre y lo compara con el cierre del mes anterior', async () => {
    await addOctoberAndNovember()

    const report = await getCommitteeReport()

    expect(report?.month).toBe('2026-11')
    expect(report?.isPreliminary).toBe(false)
    expect(report?.dataDate.toISOString().slice(0, 10)).toBe(NOVEMBER)
    expect(report?.previousMonth).toBe('2026-10')
    expect(report?.previousDataDate?.toISOString().slice(0, 10)).toBe(OCTOBER)
  })

  it('CP-161: los indicadores usan solo Pago clasificado y traen el valor del cierre anterior', async () => {
    await addOctoberAndNovember()

    const { indicators } = (await getCommitteeReport('2026-11'))!

    expect(indicators.unauthorized).toEqual({ current: 200, previous: 150 })
    expect(indicators.paid).toEqual({ current: 1050, previous: 1050 })
    expect(indicators.brandsWithUnauthorized).toEqual({ current: 2, previous: 2 })
    expect(indicators.unauthorizedPercent.current).toBeCloseTo(19.05, 2)
    expect(indicators.unauthorizedPercent.previous).toBeCloseTo(14.29, 2)
  })

  it('CP-162: los Top 10 traen el peso de cada marca y producto en el total de no autorizadas', async () => {
    await addOctoberAndNovember()

    const report = (await getCommitteeReport('2026-11'))!

    expect(report.topBrands).toEqual([
      { name: 'Nubetec', unauthorizedProducts: 1, installations: 150, share: 75, previous: 100 },
      { name: 'Orbisoft', unauthorizedProducts: 1, installations: 50, share: 25, previous: 50 }
    ])
    expect(report.unauthorizedProducts).toBe(2)
    expect(report.topProducts).toEqual([
      { name: 'Visor', brand: 'Nubetec', installations: 150, share: 75, previous: 100 },
      { name: 'Orbis Sync', brand: 'Orbisoft', installations: 50, share: 25, previous: null }
    ])
  })

  it('CP-163: los movimientos separan alzas, bajas (ausentes como 0) y productos nuevos', async () => {
    await addOctoberAndNovember()

    const { movements } = (await getCommitteeReport('2026-11'))!

    expect(movements?.increases).toEqual({ rows: [{ name: 'Visor', brand: 'Nubetec', previous: 100, current: 150 }], total: 1 })
    expect(movements?.decreases).toEqual({ rows: [{ name: 'Orbis Studio', brand: 'Orbisoft', previous: 50, current: 0 }], total: 1 })
    expect(movements?.newProducts).toEqual({ rows: [{ name: 'Orbis Sync', brand: 'Orbisoft', installations: 50 }], total: 1 })
  })

  it('CP-164: si el mes anterior no tiene cargas, no hay comparación aunque existan cierres más antiguos', async () => {
    await addProduct('Visor', 'Nubetec', { '2026-09-29': 80, [NOVEMBER]: 100 })

    const report = (await getCommitteeReport('2026-11'))!

    expect(report.previousDataDate).toBeNull()
    expect(report.indicators.unauthorized).toEqual({ current: 100, previous: null })
    expect(report.topProducts[0]?.previous).toBeNull()
    expect(report.movements).toBeNull()
  })

  it('CP-165: solo el mes en curso es preliminar y trae los pendientes de clasificación de su cierre', async () => {
    await addOctoberAndNovember()
    await addProduct('Pendiente nuevo', 'Nubetec', { '2026-12-02': 40 }, null, null)

    const december = (await getCommitteeReport('2026-12'))!
    const november = (await getCommitteeReport('2026-11'))!

    expect(december.isPreliminary).toBe(true)
    expect(december.pending).toEqual({ products: 1, installations: 40 })
    expect(november.pending).toBeNull()
  })

  it('CP-166: el contexto por tipo de pago excluye los pendientes y separa el Pago autorizado del no autorizado', async () => {
    await addOctoberAndNovember()

    const { paymentTypes } = (await getCommitteeReport('2026-11'))!

    expect(paymentTypes).toEqual({ paid: 1050, free: 300, freemium: 0, included: 0, paidUnauthorized: 200, paidAuthorized: 850 })
  })

  it('CP-167: la evolución recorre 12 meses y deja sin valor los meses sin cierre', async () => {
    await addOctoberAndNovember()

    const { evolution } = (await getCommitteeReport('2026-11'))!

    expect(evolution).toHaveLength(12)
    expect(evolution[0]).toEqual({ month: '2025-12', percent: null })
    expect(evolution[10]?.percent).toBeCloseTo(14.29, 2)
    expect(evolution[11]?.percent).toBeCloseTo(19.05, 2)
    expect(evolution.filter(point => point.percent !== null)).toHaveLength(2)
  })

  it('CP-168: el Top 10 de productos corta en 10 y ordena los empates por nombre en español', async () => {
    const names = ['Kilo', 'Juliet', 'India', 'Hotel', 'Golf', 'Foxtrot', 'Echo', 'Delta', 'Charlie', 'Bravo', 'Álgebra']
    for (const name of names) await addProduct(name, 'Nubetec', { [NOVEMBER]: 10 })

    const { topProducts, topBrands } = (await getCommitteeReport('2026-11'))!

    expect(topProducts.map(row => row.name)).toEqual(['Álgebra', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot', 'Golf', 'Hotel', 'India', 'Juliet'])
    expect(topProducts[0]?.share).toBeCloseTo(9.09, 2)
    expect(topBrands).toEqual([{ name: 'Nubetec', unauthorizedProducts: 11, installations: 110, share: 100, previous: null }])
  })
})
