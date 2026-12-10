import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { DataUploadStatus, PrismaClient } from '../server/generated/prisma/client'
import {
  findMonthlyClose, findPreviousMonthlyClose, isPreliminaryMonth, listMonthlyCloseSeries, listMonthlyCloses
} from '../server/services/reports/monthlyCloseService'
import { addUploadedInstallations } from './helpers/addUploadedInstallations'
import { createTestDatabase } from './helpers/createTestDatabase'

let prisma: PrismaClient
let productId: number

vi.mock('../server/utils/database', async (importOriginal) => {
  const original = await importOriginal<typeof import('../server/utils/database')>()
  return { ...original, getPrisma: () => Promise.resolve(prisma) }
})

beforeEach(async () => {
  await prisma?.$disconnect()
  prisma = await createTestDatabase()
  const brand = await prisma.brand.create({ data: { name: 'Nubetec' } })
  productId = (await prisma.product.create({ data: { name: 'Visor', brandId: brand.id } })).id
})

afterAll(async () => {
  await prisma.$disconnect()
})

async function addUpload(dataDate: string, status: DataUploadStatus = 'SUCCEEDED') {
  await addUploadedInstallations(prisma, productId, 10, dataDate, status)
}

function closeDates(closes: { month: string, dataDate: Date }[]) {
  return closes.map(close => [close.month, close.dataDate.toISOString().slice(0, 10)])
}

describe('listMonthlyCloses y findMonthlyClose', () => {
  it('CP-151: sin cargas exitosas no hay cierres', async () => {
    await addUpload('2026-11-17', 'FAILED')

    expect(await listMonthlyCloses()).toEqual([])
    expect(await findMonthlyClose('2026-11')).toBeNull()
  })

  it('CP-152: el cierre de cada mes es la carga exitosa con la fecha de datos más reciente, sin importar el orden de subida', async () => {
    await addUpload('2026-11-17')
    await addUpload('2026-10-28')
    await addUpload('2026-11-03')
    await addUpload('2026-10-05')

    expect(closeDates(await listMonthlyCloses())).toEqual([['2026-11', '2026-11-17'], ['2026-10', '2026-10-28']])
    expect((await findMonthlyClose('2026-11'))?.dataDate.toISOString().slice(0, 10)).toBe('2026-11-17')
  })

  it('CP-153: las cargas fallidas y eliminadas no son cierre', async () => {
    await addUpload('2026-11-03')
    await addUpload('2026-11-20', 'FAILED')
    await addUpload('2026-11-25', 'DELETED')

    expect(closeDates(await listMonthlyCloses())).toEqual([['2026-11', '2026-11-03']])
  })
})

describe('findPreviousMonthlyClose', () => {
  it('CP-154: compara con el cierre del mes calendario anterior, también entre años', async () => {
    await addUpload('2026-01-15')
    await addUpload('2025-12-30')

    expect((await findPreviousMonthlyClose('2026-01'))?.month).toBe('2025-12')
  })

  it('CP-155: si el mes anterior no tiene cierre, no hay comparación aunque existan cierres más antiguos', async () => {
    await addUpload('2026-11-17')
    await addUpload('2026-09-29')

    expect(await findPreviousMonthlyClose('2026-11')).toBeNull()
  })
})

describe('listMonthlyCloseSeries', () => {
  it('CP-156: entrega los 12 meses calendario hasta el mes elegido, con los meses sin cierre vacíos', async () => {
    await addUpload('2026-11-17')
    await addUpload('2026-09-29')
    await addUpload('2025-11-28')

    const series = await listMonthlyCloseSeries('2026-11')

    expect(series.map(item => item.month)).toEqual([
      '2025-12', '2026-01', '2026-02', '2026-03', '2026-04', '2026-05',
      '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'
    ])
    expect(series.filter(item => item.close).map(item => item.month)).toEqual(['2026-09', '2026-11'])
  })
})

describe('isPreliminaryMonth', () => {
  it('CP-157: solo el mes en curso es preliminar', () => {
    const today = new Date(2026, 11, 9)

    expect(isPreliminaryMonth('2026-12', today)).toBe(true)
    expect(isPreliminaryMonth('2026-11', today)).toBe(false)
  })
})
