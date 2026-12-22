import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Administration, Authorization, PaymentType, PrismaClient } from '../server/generated/prisma/client'
import { getManagementReport } from '../server/services/reports/managementReportService'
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

const NOVEMBER = '2026-11-27'
const DECEMBER = '2026-12-05'

async function addSpecialist(name: string, lastName: string) {
  const specialist = await prisma.specialist.create({ data: { name, lastName, email: `${name.toLowerCase()}@example.com` } })
  return specialist.id
}

async function addBrand(name: string, administration: Administration | null, specialistId: number | null = null) {
  const brand = await prisma.brand.create({ data: { name, administration, specialistId } })
  return brand.id
}

async function addProduct(
  name: string,
  brandId: number,
  installations: Record<string, number>,
  paymentType: PaymentType | null = 'PAID',
  authorization: Authorization | null = 'UNAUTHORIZED'
) {
  const product = await prisma.product.create({ data: { name, brandId, paymentType, authorization } })
  for (const [dataDate, count] of Object.entries(installations)) await addUploadedInstallations(prisma, product.id, count, dataDate)
}

async function markCreatedIn(brandId: number, dataDate: string) {
  const upload = await prisma.dataUpload.findFirstOrThrow({ where: { dataDate: new Date(`${dataDate}T00:00:00Z`) } })
  await prisma.brand.update({ where: { id: brandId }, data: { createdInUploadId: upload.id } })
}

async function addNovemberAndDecember() {
  const ana = await addSpecialist('Ana', 'Pérez')
  await addSpecialist('Beto', 'Soto')
  const nubetec = await addBrand('Nubetec', 'LICENSING', ana)
  const orbisoft = await addBrand('Orbisoft', 'EXTERNAL', ana)
  const sombra = await addBrand('Sombra', 'EXTERNAL')
  const libresoft = await addBrand('Libresoft', 'EXTERNAL')
  await addBrand('Quieta', 'EXTERNAL', ana)
  const pending = await addBrand('Pendiente', null)
  await addProduct('Visor', nubetec, { [NOVEMBER]: 100, [DECEMBER]: 150 })
  await addProduct('Visor Pro', nubetec, { [DECEMBER]: 850 }, 'PAID', 'AUTHORIZED')
  await addProduct('Orbis', orbisoft, { [NOVEMBER]: 40, [DECEMBER]: 30 })
  await addProduct('Sombra Tool', sombra, { [DECEMBER]: 20 })
  await addProduct('Lector', libresoft, { [DECEMBER]: 300 }, 'FREE', 'AUTHORIZED')
  await addProduct('Raro', pending, { [DECEMBER]: 5 })
  await markCreatedIn(sombra, DECEMBER)
}

describe('getManagementReport', () => {
  it('CP-169: sin cargas exitosas no hay reporte', async () => {
    expect(await getManagementReport()).toBeNull()
  })

  it('CP-170: indicadores de marcas no gratuitas, instalaciones Pago y no autorizadas por administración', async () => {
    await addNovemberAndDecember()

    const report = (await getManagementReport())!

    expect(report.latestDate).toEqual(new Date(`${DECEMBER}T00:00:00Z`))
    expect(report.previousMonth).toBe('2026-11')
    expect(report.indicators).toEqual({
      brands: 4,
      licensingBrands: 1,
      externalBrands: 3,
      paidInstallations: 1055,
      externalInstallations: 50,
      unauthorized: 205,
      externalUnauthorized: 50,
      externalWithoutSpecialist: 1,
      externalWithoutSpecialistUnauthorized: 20
    })
  })

  it('CP-171: detalle por especialista ordenado por no autorizadas, con la fila sin especialista aparte', async () => {
    await addNovemberAndDecember()

    const report = (await getManagementReport())!

    expect(report.specialists).toEqual([
      { name: 'Ana Pérez', licensingBrands: 1, externalBrands: 2, pendingBrands: 0, installations: 1030, licensingUnauthorized: 150, externalUnauthorized: 30, pendingUnauthorized: 0, unauthorized: 180 },
      { name: 'Beto Soto', licensingBrands: 0, externalBrands: 0, pendingBrands: 0, installations: 0, licensingUnauthorized: 0, externalUnauthorized: 0, pendingUnauthorized: 0, unauthorized: 0 }
    ])
    expect(report.withoutSpecialist).toEqual({
      licensingBrands: 0, externalBrands: 1, pendingBrands: 1, installations: 25,
      licensingUnauthorized: 0, externalUnauthorized: 20, pendingUnauthorized: 5, unauthorized: 25
    })
  })

  it('CP-199: al eliminar al especialista, su marca Administra Licen pasa a la fila Sin especialista y la tabla cuadra con el indicador', async () => {
    const ana = await addSpecialist('Ana', 'Pérez')
    await addProduct('Visor', await addBrand('Nubetec', 'LICENSING', ana), { [DECEMBER]: 180 })
    await addProduct('Sombra Tool', await addBrand('Sombra', 'EXTERNAL'), { [DECEMBER]: 60 })

    await deleteSpecialist(ana)
    const report = (await getManagementReport())!

    expect(report.specialists).toEqual([])
    expect(report.withoutSpecialist).toEqual({
      licensingBrands: 1, externalBrands: 1, pendingBrands: 0, installations: 240,
      licensingUnauthorized: 180, externalUnauthorized: 60, pendingUnauthorized: 0, unauthorized: 240
    })
    expect(report.indicators.unauthorized).toBe(240)
  })

  it('CP-200: las marcas pendientes entran al detalle, en Sin especialista o con su especialista, y la tabla cuadra con los indicadores', async () => {
    const ana = await addSpecialist('Ana', 'Pérez')
    await addProduct('Raro', await addBrand('Pendiente', null), { [DECEMBER]: 10 })
    await addProduct('Raro Pro', await addBrand('Pendiente de Ana', null, ana), { [DECEMBER]: 7 })
    await addProduct('Sin tipo', await addBrand('Pendiente sin Pago', null), { [DECEMBER]: 80 }, null, null)

    const { indicators, specialists, withoutSpecialist, gaps } = (await getManagementReport())!

    expect(withoutSpecialist).toMatchObject({ pendingBrands: 1, installations: 10, pendingUnauthorized: 10, unauthorized: 10 })
    expect(specialists[0]).toMatchObject({ name: 'Ana Pérez', pendingBrands: 1, installations: 7, pendingUnauthorized: 7, unauthorized: 7 })
    expect(indicators).toMatchObject({ brands: 0, paidInstallations: 17, unauthorized: 17 })
    expect(gaps.specialistsWithoutBrands).toEqual([])
  })

  it('CP-172: marcas externas con variación contra el cierre del mes anterior y brechas de gestión', async () => {
    await addNovemberAndDecember()

    const report = (await getManagementReport())!

    expect(report.externalBrands).toEqual([
      { name: 'Orbisoft', specialist: 'Ana Pérez', installations: 30, unauthorized: 30, previous: 40 },
      { name: 'Sombra', specialist: null, installations: 20, unauthorized: 20, previous: null },
      { name: 'Quieta', specialist: 'Ana Pérez', installations: 0, unauthorized: 0, previous: 0 }
    ])
    expect(report.gaps).toEqual({
      withoutSpecialist: [{ name: 'Sombra', unauthorized: 20 }],
      newWithoutSpecialist: [{ name: 'Sombra', unauthorized: 20 }],
      specialistsWithoutBrands: ['Beto Soto']
    })
  })

  it('CP-173: compara con el cierre del mes anterior y no con otra carga del mismo mes; sin ese cierre no hay variación', async () => {
    const brand = await addBrand('Orbisoft', 'EXTERNAL')
    await addProduct('Orbis', brand, { '2026-10-28': 70, '2026-12-02': 60, [DECEMBER]: 50 })
    await markCreatedIn(brand, '2026-10-28')

    const report = (await getManagementReport())!

    expect(report.previousMonth).toBeNull()
    expect(report.previousDataDate).toBeNull()
    expect(report.externalBrands).toEqual([{ name: 'Orbisoft', specialist: null, installations: 50, unauthorized: 50, previous: null }])
    expect(report.gaps.newWithoutSpecialist).toEqual([])
  })

  it('CP-174: las marcas sin especialista del Top 5 se ordenan por no autorizadas y luego por nombre', async () => {
    for (const [name, count] of [['Zeta', 10], ['Álamo', 10], ['Beta', 30], ['Gama', 5], ['Delta', 8], ['Omega', 1]] as const) {
      const brand = await addBrand(name, 'EXTERNAL')
      await addProduct(`${name} App`, brand, { [DECEMBER]: count })
    }

    const { gaps, indicators } = (await getManagementReport())!

    expect(gaps.withoutSpecialist.map(brand => brand.name)).toEqual(['Beta', 'Álamo', 'Zeta', 'Delta', 'Gama'])
    expect(indicators.externalWithoutSpecialist).toBe(6)
  })
})
