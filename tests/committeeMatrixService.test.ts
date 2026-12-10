import ExcelJS from 'exceljs'
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Authorization, PaymentType, PrismaClient } from '../server/generated/prisma/client'
import { buildCommitteeMatrixWorkbook, getCommitteeMatrix } from '../server/services/reports/committeeMatrixService'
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
const EARLY_DECEMBER = '2026-12-02'
const DECEMBER = '2026-12-05'

async function addProduct(
  brandName: string,
  name: string,
  installations: Record<string, number>,
  paymentType: PaymentType | null = 'PAID',
  authorization: Authorization | null = 'UNAUTHORIZED'
) {
  const brand = await prisma.brand.upsert({ where: { name: brandName }, update: {}, create: { name: brandName } })
  const product = await prisma.product.create({ data: { name, brandId: brand.id, paymentType, authorization } })
  for (const [dataDate, count] of Object.entries(installations)) await addUploadedInstallations(prisma, product.id, count, dataDate)
}

async function addNovemberAndDecember() {
  await addProduct('Orbisoft', 'Visor', { [NOVEMBER]: 40, [DECEMBER]: 30 })
  await addProduct('Nubetec', 'Editor', { [NOVEMBER]: 100, [EARLY_DECEMBER]: 500, [DECEMBER]: 120 }, 'PAID', 'AUTHORIZED')
  await addProduct('Nubetec', 'Agenda', { [DECEMBER]: 15 })
  await addProduct('Álamo', 'Lector', { [NOVEMBER]: 9, [DECEMBER]: 9 }, 'FREE', 'AUTHORIZED')
  await addProduct('Álamo', 'Borrador', { [DECEMBER]: 6 }, null, null)
  await addProduct('Orbisoft', 'Retirado', { [NOVEMBER]: 50 })
}

describe('getCommitteeMatrix', () => {
  it('CP-175: sin cargas no hay matriz', async () => {
    expect(await getCommitteeMatrix()).toBeNull()
  })

  it('CP-176: una fila por producto de la última carga, ordenada por marca y producto, con el valor del cierre anterior', async () => {
    await addNovemberAndDecember()
    const matrix = await getCommitteeMatrix()

    expect(matrix?.latestDate).toEqual(new Date(`${DECEMBER}T00:00:00Z`))
    expect(matrix?.previousCloseDate).toEqual(new Date(`${NOVEMBER}T00:00:00Z`))
    expect(matrix?.rows).toEqual([
      { brand: 'Álamo', product: 'Borrador', authorization: 'Pendiente', paymentType: 'Pendiente', installations: 6, previous: null },
      { brand: 'Álamo', product: 'Lector', authorization: 'Autorizado', paymentType: 'Free', installations: 9, previous: 9 },
      { brand: 'Nubetec', product: 'Agenda', authorization: 'No autorizado', paymentType: 'Pago', installations: 15, previous: null },
      { brand: 'Nubetec', product: 'Editor', authorization: 'Autorizado', paymentType: 'Pago', installations: 120, previous: 100 },
      { brand: 'Orbisoft', product: 'Visor', authorization: 'No autorizado', paymentType: 'Pago', installations: 30, previous: 40 }
    ])
  })

  it('CP-177: los totales son los de la última carga (instalaciones, de Pago y Pago no autorizadas)', async () => {
    await addNovemberAndDecember()
    const matrix = await getCommitteeMatrix()

    expect(matrix?.totals).toEqual({ installations: 180, paid: 165, unauthorized: 45 })
  })

  it('CP-178: sin cierre del mes anterior no hay valor anterior en ninguna fila', async () => {
    await addProduct('Orbisoft', 'Visor', { '2026-10-28': 40, [EARLY_DECEMBER]: 35, [DECEMBER]: 30 })
    const matrix = await getCommitteeMatrix()

    expect(matrix?.previousCloseDate).toBeNull()
    expect(matrix?.rows.map(row => row.previous)).toEqual([null])
  })
})

describe('buildCommitteeMatrixWorkbook', () => {
  async function readSheet() {
    const matrix = await getCommitteeMatrix()
    const workbook = new ExcelJS.Workbook()
    await workbook.xlsx.load(await buildCommitteeMatrixWorkbook(matrix!))
    const sheet = workbook.worksheets[0]!
    const values: unknown[][] = []
    sheet.eachRow(row => values.push((row.values as unknown[]).slice(1)))
    return values
  }

  it('CP-179: el XLSX trae el resumen, una fila por producto con su delta ("Nuevo" si no estaba en el cierre) y el total', async () => {
    await addNovemberAndDecember()
    const values = await readSheet()

    expect(values.slice(1, 7)).toEqual([
      ['Corte', '05-12-2026'],
      ['Cierre anterior', '27-11-2026'],
      ['Instalaciones totales', 180],
      ['Instalaciones de Pago', 165],
      ['Pago no autorizadas', 45],
      ['% Pago no autorizado', 45 / 165]
    ])
    expect(values[7]).toEqual(['Marca', 'Producto', 'Autorización', 'Tipo de pago', 'Instalaciones', 'Delta vs. cierre anterior'])
    expect(values.slice(8, 13).map(row => row[5])).toEqual(['Nuevo', 0, 'Nuevo', 20, -10])
    expect(values[13]).toEqual(['Total', '', '', '', 180, ''])
  })

  it('CP-180: sin cierre anterior el delta queda en "—"', async () => {
    await addProduct('Orbisoft', 'Visor', { [DECEMBER]: 30 })
    const values = await readSheet()

    expect(values[2]).toEqual(['Cierre anterior', '—'])
    expect(values[8]).toEqual(['Orbisoft', 'Visor', 'No autorizado', 'Pago', 30, '—'])
  })
})
