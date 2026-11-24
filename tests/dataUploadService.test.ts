import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PrismaClient } from '../server/generated/prisma/client'
import {
  createUpload, deleteUpload, getLatestUpload, getUploadDetail, getUploadMonths, getUploads, getUploadSnapshot, previewUpload
} from '../server/services/dataUploads/dataUploadService'
import { getBrandReport } from '../server/services/reports/brandReportService'
import { dataUploadListQuerySchema } from '../shared/schemas/dataUploadSchema'
import { createTestDatabase } from './helpers/createTestDatabase'

let prisma: PrismaClient
let userId: number

const TODAY = new Date(2026, 10, 23, 12)

vi.mock('../server/utils/database', async (importOriginal) => {
  const original = await importOriginal<typeof import('../server/utils/database')>()
  return { ...original, getPrisma: () => Promise.resolve(prisma) }
})

beforeEach(async () => {
  await prisma?.$disconnect()
  prisma = await createTestDatabase()
  const user = await prisma.user.create({ data: { name: 'Gabriela', email: 'pruebas@example.com', passwordHash: 'sin-uso' } })
  userId = user.id
})

afterAll(async () => {
  await prisma.$disconnect()
})

function csv(date: string, rows: [string, string, number | string][]) {
  const lines = ['Fecha;Producto;Cantidad;Marca', ...rows.map(([product, brand, count]) => `${date};${product};${count};${brand}`)]
  return Buffer.from(lines.join('\r\n'))
}

function upload(date: string, rows: [string, string, number | string][]) {
  return createUpload('carga.csv', csv(date, rows), userId, TODAY)
}

describe('createUpload', () => {
  it('CP-101: guarda la foto, une con el catálogo y crea pendientes las marcas y productos nuevos', async () => {
    const brand = await prisma.brand.create({ data: { name: 'Nubetéc', administration: 'LICENSING' } })
    await prisma.product.create({ data: { name: 'Visor', brandId: brand.id, paymentType: 'PAID', authorization: 'AUTHORIZED' } })

    const result = await upload('17/11/2026', [['visor', 'NUBETEC', 40], ['Editor', 'nubetec', 5], ['Podman', 'Red Hat', 3]])

    expect(result.status).toBe('SUCCEEDED')
    const redHat = await prisma.brand.findFirstOrThrow({ where: { name: 'Red Hat' } })
    expect(redHat).toMatchObject({ administration: null, specialistId: null, createdInUploadId: result.id })
    const podman = await prisma.product.findFirstOrThrow({ where: { name: 'Podman' } })
    expect(podman).toMatchObject({ paymentType: null, authorization: null, brandId: redHat.id, createdInUploadId: result.id })
    expect(await prisma.brand.count()).toBe(2)
    expect(await prisma.product.findFirstOrThrow({ where: { name: 'Editor' } })).toMatchObject({ brandId: brand.id })
    expect(await prisma.uploadedInstallation.count({ where: { dataUploadId: result.id } })).toBe(3)
    expect(await prisma.dataUpload.findUniqueOrThrow({ where: { id: result.id } }))
      .toMatchObject({ dataDate: new Date('2026-11-17T00:00:00Z'), fileName: 'carga.csv', userId })
  })

  it('CP-102: con al menos un error, la carga queda Fallida con sus errores y no crea nada', async () => {
    const result = await upload('17/11/2026', [['Visor', 'Nubetec', 1], ['', 'Microsoft', 115]])

    expect(result.status).toBe('FAILED')
    expect(await prisma.product.count()).toBe(0)
    expect(await prisma.brand.count()).toBe(0)
    expect(await prisma.dataUploadError.findMany({ select: { row: true, column: true, problem: true } }))
      .toEqual([{ row: 3, column: 'Producto', problem: 'Falta el nombre del producto.' }])
  })

  it('CP-103: bloquea el archivo sin fecha, con fecha futura o con una fecha que ya tiene una carga exitosa', async () => {
    const noDate = Buffer.from('Producto;Cantidad;Marca\r\nVisor;1;Nubetec')
    await expect(createUpload('carga.csv', noDate, userId, TODAY)).rejects.toMatchObject({ reason: 'uploadBlocked' })
    await expect(upload('24/11/2026', [['Visor', 'Nubetec', 1]])).rejects.toMatchObject({
      reason: 'uploadBlocked', message: 'La fecha de los datos (24-11-2026) es posterior a hoy.'
    })

    const first = await upload('23/11/2026', [['Visor', 'Nubetec', 1]])
    await expect(upload('23/11/2026', [['Visor', 'Nubetec', 2]])).rejects.toMatchObject({
      reason: 'uploadBlocked',
      message: `Ya existe la carga N° ${String(first.id).padStart(4, '0')} con datos del 23-11-2026. Elimínala antes de cargar otra con la misma fecha.`
    })
    expect(await prisma.dataUpload.count()).toBe(1)
  })

  it('CP-104: una fecha con solo cargas fallidas o eliminadas se puede volver a cargar', async () => {
    await upload('10/11/2026', [['Visor', 'Nubetec', 'x']])
    const deleted = await upload('10/11/2026', [['Visor', 'Nubetec', 1]])
    await deleteUpload(deleted.id)

    const result = await upload('10/11/2026', [['Visor', 'Nubetec', 2]])

    expect(result.status).toBe('SUCCEEDED')
  })

  it('CP-117: una marca nueva escrita de dos formas en el mismo archivo se crea una sola vez', async () => {
    const result = await upload('18/09/2026', [['EPSON APD5', 'SEIKO EPSON CORPORATION', 88], ['EPSON L14150', 'Seiko Epson Corporation', 1]])

    expect(result.status).toBe('SUCCEEDED')
    const brands = await prisma.brand.findMany({ include: { _count: { select: { products: true } } } })
    expect(brands.map(brand => [brand.name, brand._count.products])).toEqual([['SEIKO EPSON CORPORATION', 2]])
  })
})

describe('previewUpload', () => {
  it('CP-105: resume el archivo y compara con el catálogo y con la última carga', async () => {
    await upload('17/11/2026', [['Visor', 'Nubetec', 10], ['Editor', 'Nubetec', 5]])

    const preview = await previewUpload('nueva.csv', csv('20/11/2026', [['VISOR', 'Nubetec', 12], ['Podman', 'Red Hat', 3]]), TODAY)

    expect(preview).toMatchObject({
      dataDate: new Date('2026-11-20T00:00:00Z'), blocking: null, errorCount: 0,
      products: 2, brands: 2, installations: 15, newProducts: 1, newBrands: 1, missingProducts: 1, identicalTo: null
    })
  })

  it('CP-106: avisa si el contenido es idéntico a una carga anterior, sin bloquear', async () => {
    const first = await upload('17/11/2026', [['Visor', 'Nubetec', 10]])

    const preview = await previewUpload('otra.csv', csv('20/11/2026', [['Visor', 'Nubetec', 10]]), TODAY)

    expect(preview.blocking).toBeNull()
    expect(preview.identicalTo).toEqual({ id: first.id, dataDate: new Date('2026-11-17T00:00:00Z') })
  })

  it('CP-107: informa el bloqueo y los errores sin guardar nada', async () => {
    const preview = await previewUpload('nueva.csv', csv('25/11/2026', [['', 'Nubetec', 1]]), TODAY)

    expect(preview.blocking).toBe('La fecha de los datos (25-11-2026) es posterior a hoy.')
    expect(preview.errorCount).toBe(1)
    expect(await prisma.dataUpload.count()).toBe(0)
  })
})

describe('historial', () => {
  it('CP-108: ordena por fecha de los datos sin importar el orden de subida, y filtra por estado y mes', async () => {
    const november = await upload('17/11/2026', [['Visor', 'Nubetec', 10], ['Editor', 'Nubetec', 5]])
    const october = await upload('28/10/2026', [['Visor', 'Nubetec', 8]])
    const failed = await upload('20/11/2026', [['Visor', 'Nubetec', 'x']])

    const all = await getUploads(dataUploadListQuerySchema.parse({}))
    const succeeded = await getUploads(dataUploadListQuerySchema.parse({ status: 'SUCCEEDED', month: '2026-11' }))

    expect(all.rows.map(row => [row.id, row.rows, row.userName])).toEqual([
      [failed.id, null, 'Gabriela'], [november.id, 2, 'Gabriela'], [october.id, 1, 'Gabriela']
    ])
    expect(succeeded).toMatchObject({ total: 1, rows: [{ id: november.id }] })
    expect(await getUploadMonths()).toEqual(['2026-11', '2026-10'])
  })

  it('CP-109: la última carga es la de fecha de datos más reciente, exitosa o fallida', async () => {
    expect(await getLatestUpload()).toBeNull()
    const november = await upload('17/11/2026', [['Visor', 'Nubetec', 10], ['Podman', 'Red Hat', 3]])
    await upload('01/11/2026', [['Visor', 'Nubetec', 9]])

    expect(await getLatestUpload()).toMatchObject({
      current: { id: november.id, rows: 2, pendingNewProducts: 2 },
      lastProcessed: { status: 'SUCCEEDED', isCurrent: false, isOlderThanCurrent: true, rows: 1, pendingNewProducts: 0 }
    })

    const failed = await upload('20/11/2026', [['Visor', 'Nubetec', 'x']])
    expect(await getLatestUpload()).toMatchObject({
      current: { id: november.id },
      lastProcessed: { id: failed.id, status: 'FAILED', errorCount: 1, isCurrent: false }
    })
  })

  it('CP-119: el último archivo procesado es el más reciente en subirse; si es el vigente, se marca como tal', async () => {
    const first = await upload('10/11/2026', [['Visor', 'Nubetec', 9]])
    expect(await getLatestUpload()).toMatchObject({
      current: { id: first.id }, lastProcessed: { id: first.id, isCurrent: true, isOlderThanCurrent: false }
    })

    const newest = await upload('21/11/2026', [['Visor', 'Nubetec', 10]])
    const older = await upload('03/11/2026', [['Visor', 'Nubetec', 8]])
    expect(await getLatestUpload()).toMatchObject({
      current: { id: newest.id }, lastProcessed: { id: older.id, isCurrent: false, isOlderThanCurrent: true }
    })

    await deleteUpload(older.id)
    expect(await getLatestUpload()).toMatchObject({ lastProcessed: { id: newest.id, isCurrent: true } })
  })
})

describe('getUploadDetail y getUploadSnapshot', () => {
  it('CP-110: cuenta nuevos y ausentes contra la carga exitosa anterior por fecha', async () => {
    const later = await upload('17/11/2026', [['Visor', 'Nubetec', 10], ['Podman', 'Red Hat', 3]])
    await upload('03/11/2026', [['Visor', 'Nubetec', 9], ['Editor', 'Nubetec', 4], ['Planilla', 'Nubetec', 1]])

    const detail = await getUploadDetail(later.id)

    expect(detail.summary).toMatchObject({ products: 2, brands: 2, installations: 13, newProducts: 2, missingProducts: 2 })
  })

  it('CP-111: entrega la foto de a 20 filas, con búsqueda e íconos de lo que creó la carga', async () => {
    const brand = await prisma.brand.create({ data: { name: 'Nubetec', administration: 'EXTERNAL' } })
    await prisma.product.create({ data: { name: 'Visor', brandId: brand.id } })
    const rows: [string, string, number][] = Array.from({ length: 24 }, (_, index) => [`Producto ${index + 1}`, 'Red Hat', index + 1])
    const result = await upload('17/11/2026', [...rows, ['Visor', 'Nubetec', 100]])

    const first = await getUploadSnapshot(result.id, { page: 1, search: '' })
    const found = await getUploadSnapshot(result.id, { page: 1, search: 'nube' })

    expect(first.total).toBe(25)
    expect(first.rows).toHaveLength(20)
    expect(first.rows[0]).toMatchObject({ product: 'Visor', brand: 'Nubetec', installations: 100, isNewProduct: false, isNewBrand: false })
    expect(first.rows[1]).toMatchObject({ product: 'Producto 24', isNewProduct: true, isNewBrand: true })
    expect(found.rows.map(row => row.product)).toEqual(['Visor'])
  })

  it('CP-112: una carga fallida entrega sus errores y una que no existe da notFound', async () => {
    const failed = await upload('17/11/2026', [['Visor', '', 1]])

    expect(await getUploadDetail(failed.id)).toMatchObject({
      status: 'FAILED', summary: null, errors: [{ row: 2, column: 'Marca', problem: 'Falta la marca.' }]
    })
    await expect(getUploadDetail(999)).rejects.toMatchObject({ reason: 'notFound' })
    await expect(getUploadSnapshot(999, { page: 1, search: '' })).rejects.toMatchObject({ reason: 'notFound' })
  })
})

describe('deleteUpload', () => {
  it('CP-113: borra lo que creó la carga, la deja Eliminada y los reportes vuelven a la carga anterior', async () => {
    const brand = await prisma.brand.create({ data: { name: 'Nubetec', administration: 'EXTERNAL' } })
    await prisma.product.create({ data: { name: 'Visor', brandId: brand.id, paymentType: 'PAID', authorization: 'AUTHORIZED' } })
    await upload('03/11/2026', [['Visor', 'Nubetec', 9]])
    const latest = await upload('17/11/2026', [['Visor', 'Nubetec', 10], ['Podman', 'Red Hat', 3]])

    await deleteUpload(latest.id)

    expect(await prisma.dataUpload.findUniqueOrThrow({ where: { id: latest.id } })).toMatchObject({ status: 'DELETED' })
    expect(await prisma.product.findMany({ select: { name: true } })).toEqual([{ name: 'Visor' }])
    expect(await prisma.brand.findMany({ select: { name: true } })).toEqual([{ name: 'Nubetec' }])
    expect((await getBrandReport()).topPaidBrands).toEqual([{ name: 'Nubetec', administration: 'EXTERNAL', installations: 9 }])
  })

  it('CP-114: no elimina si un producto o marca que creó viene en otra carga exitosa', async () => {
    const first = await upload('03/11/2026', [['Podman', 'Red Hat', 3]])
    const second = await upload('17/11/2026', [['Podman', 'Red Hat', 4]])

    await expect(deleteUpload(first.id)).rejects.toMatchObject({
      reason: 'uploadInUse',
      message: `El producto Podman se creó con esta carga y también viene en la carga N° ${String(second.id).padStart(4, '0')}. Elimina primero esa carga.`
    })
    await deleteUpload(second.id)
    await deleteUpload(first.id)
    expect(await prisma.product.count()).toBe(0)
  })

  it('CP-118: una carga eliminada pierde toda su foto, también las filas de productos que creó otra carga', async () => {
    await upload('03/11/2026', [['Visor', 'Nubetec', 9]])
    const latest = await upload('17/11/2026', [['Visor', 'Nubetec', 10], ['Podman', 'Red Hat', 3]])

    await deleteUpload(latest.id)

    expect(await prisma.uploadedInstallation.count({ where: { dataUploadId: latest.id } })).toBe(0)
    expect(await getUploadDetail(latest.id)).toMatchObject({ status: 'DELETED', summary: null, errors: [] })
    expect((await getUploadSnapshot(latest.id, { page: 1, search: '' })).total).toBe(0)
    expect(await prisma.product.findMany({ select: { name: true } })).toEqual([{ name: 'Visor' }])
  })

  it('CP-115: no elimina cargas fallidas, eliminadas ni inexistentes', async () => {
    const failed = await upload('03/11/2026', [['Podman', 'Red Hat', 'x']])

    await expect(deleteUpload(failed.id)).rejects.toMatchObject({ reason: 'uploadNotDeletable' })
    await expect(deleteUpload(999)).rejects.toMatchObject({ reason: 'notFound' })
  })
})
