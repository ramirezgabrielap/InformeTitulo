import type { Prisma } from '../../generated/prisma/client'
import type { DataUploadListQuery, SnapshotQuery } from '../../../shared/schemas/dataUploadSchema'
import { formatDataDate, formatUploadNumber } from '../../../shared/utils/formatUploadNumber'
import { listBrandNames } from '../../repositories/brandRepository'
import {
  findCreatedItemsInOtherUploads, findLatestSucceededUpload, findLatestSucceededUploadId,
  findLastProcessedUpload, findPreviousSucceededUploadId, findSucceededUploadByDate, findSucceededUploadByHash,
  findUploadById, insertFailedUpload, insertSucceededUpload, listUploadMonths, listUploadsPage, markUploadDeleted
} from '../../repositories/dataUploadRepository'
import { listProductNames } from '../../repositories/productRepository'
import { toMonthKey } from '../../utils/monthKey'
import {
  countMissingProducts, listSnapshotPage, listSnapshotProductNames, summarizeUpload
} from '../../repositories/uploadedInstallationRepository'
import { readSpreadsheet } from '../../utils/readSpreadsheet'
import { ServiceError } from '../serviceError'
import { parseUploadTable } from './uploadFileParser'
import type { ParsedUpload } from './uploadFileParser'

const SNAPSHOT_PAGE_SIZE = 20
const PREVIEW_ERRORS = 50

export function toProductKey(name: string) {
  return name.toLowerCase()
}

export function toBrandKey(name: string) {
  return name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

export async function previewUpload(fileName: string, content: Buffer, today = new Date()) {
  const parsed = await readUpload(fileName, content)
  const [blocking, identical, catalog, latestNames] = await Promise.all([
    findBlockingProblem(parsed, today),
    parsed.errors.length ? null : findSucceededUploadByHash(parsed.contentHash),
    loadCatalogKeys(),
    findLatestSucceededUploadId().then(listSnapshotProductNames)
  ])
  const fileProducts = new Set(parsed.rows.map(row => toProductKey(row.product)))
  const fileBrands = new Set(parsed.rows.map(row => toBrandKey(row.brand)))
  return {
    dataDate: parsed.dataDate,
    blocking,
    errors: parsed.errors.slice(0, PREVIEW_ERRORS),
    errorCount: parsed.errors.length,
    products: parsed.rows.length,
    brands: fileBrands.size,
    installations: parsed.rows.reduce((total, row) => total + row.installations, 0),
    newProducts: [...fileProducts].filter(key => !catalog.productIds.has(key)).length,
    newBrands: [...fileBrands].filter(key => !catalog.brandIds.has(key)).length,
    missingProducts: latestNames.filter(name => !fileProducts.has(toProductKey(name))).length,
    identicalTo: identical
  }
}

export async function createUpload(fileName: string, content: Buffer, userId: number, today = new Date()) {
  const parsed = await readUpload(fileName, content)
  const blocking = await findBlockingProblem(parsed, today)
  if (blocking || !parsed.dataDate) throw new ServiceError('uploadBlocked', blocking ?? 'El archivo no trae la fecha de los datos.')

  const upload = { dataDate: parsed.dataDate, fileName, fileHash: parsed.contentHash, userId }
  if (parsed.errors.length) {
    const { id } = await insertFailedUpload(upload, parsed.errors)
    return { id, status: 'FAILED' as const }
  }
  const { productIds, brandIds } = await loadCatalogKeys()
  const rows = parsed.rows.map(row => ({ ...row, productKey: toProductKey(row.product), brandKey: toBrandKey(row.brand) }))
  const { id } = await insertSucceededUpload(upload, rows, productIds, brandIds)
  return { id, status: 'SUCCEEDED' as const }
}

export async function getUploads({ page, pageSize, status, month }: DataUploadListQuery) {
  const where: Prisma.DataUploadWhereInput = {}
  if (status) where.status = status
  if (month) {
    const [year, monthNumber] = month.split('-').map(Number) as [number, number]
    where.dataDate = { gte: new Date(Date.UTC(year, monthNumber - 1, 1)), lt: new Date(Date.UTC(year, monthNumber, 1)) }
  }
  const { rows, total } = await listUploadsPage(where, (page - 1) * pageSize, pageSize)
  return {
    rows: rows.map(({ _count, user, ...upload }) => ({
      ...upload,
      userName: user.name,
      rows: upload.status === 'SUCCEEDED' ? _count.installations : null
    })),
    total
  }
}

export async function getUploadMonths() {
  const dates = await listUploadMonths()
  return [...new Set(dates.map(({ dataDate }) => toMonthKey(dataDate)))]
}

export async function getLatestUpload() {
  const [lastProcessed, current] = await Promise.all([findLastProcessedUpload(), findLatestSucceededUpload()])
  if (!lastProcessed) return null
  const upload = await findUploadById(lastProcessed.id)
  if (!upload) return null
  const header = { id: upload.id, dataDate: upload.dataDate, uploadedAt: upload.uploadedAt, status: upload.status, userName: upload.user.name }
  const currentSummary = current ? await summarizeUpload(current.id) : null
  const currentUpload = current && currentSummary
    ? { id: current.id, dataDate: current.dataDate, rows: currentSummary.products, pendingNewProducts: currentSummary.pendingNewProducts }
    : null
  if (upload.status === 'FAILED') {
    return {
      current: currentUpload,
      lastProcessed: { ...header, isCurrent: false, isOlderThanCurrent: false, errorCount: upload.errors.length }
    }
  }
  const summary = upload.id === current?.id ? currentSummary! : await summarizeUpload(upload.id)
  return {
    current: currentUpload,
    lastProcessed: {
      ...header,
      isCurrent: upload.id === current?.id,
      isOlderThanCurrent: !!current && upload.dataDate < current.dataDate,
      rows: summary.products,
      pendingNewProducts: summary.pendingNewProducts
    }
  }
}

export async function getUploadDetail(id: number) {
  const upload = await findUploadById(id)
  if (!upload) throw new ServiceError('notFound', 'La carga no existe.')
  const header = { id: upload.id, dataDate: upload.dataDate, uploadedAt: upload.uploadedAt, status: upload.status, userName: upload.user.name }
  if (upload.status === 'FAILED') return { ...header, errors: upload.errors, summary: null }
  if (upload.status === 'DELETED') return { ...header, errors: [], summary: null }
  const [summary, previousId] = await Promise.all([summarizeUpload(id), findPreviousSucceededUploadId(upload.dataDate)])
  const missingProducts = await countMissingProducts(id, previousId)
  return { ...header, errors: [], summary: { ...summary, missingProducts } }
}

export async function getUploadSnapshot(id: number, { page, search }: SnapshotQuery) {
  if (!await findUploadById(id)) throw new ServiceError('notFound', 'La carga no existe.')
  const { rows, total } = await listSnapshotPage(id, search, (page - 1) * SNAPSHOT_PAGE_SIZE, SNAPSHOT_PAGE_SIZE)
  return {
    rows: rows.map(({ installations, product }) => ({
      productId: product.id,
      product: product.name,
      brand: product.brand.name,
      installations,
      isNewProduct: product.createdInUploadId === id,
      isNewBrand: product.brand.createdInUploadId === id
    })),
    total,
    pageSize: SNAPSHOT_PAGE_SIZE
  }
}

export async function deleteUpload(id: number) {
  const upload = await findUploadById(id)
  if (!upload) throw new ServiceError('notFound', 'La carga no existe.')
  if (upload.status !== 'SUCCEEDED') throw new ServiceError('uploadNotDeletable', 'Solo se pueden eliminar cargas exitosas.')
  const conflict = await findCreatedItemsInOtherUploads(id)
  if (conflict) {
    const item = conflict.product.createdInUploadId === id
      ? `El producto ${conflict.product.name}`
      : `La marca ${conflict.product.brand.name}`
    throw new ServiceError('uploadInUse',
      `${item} se creó con esta carga y también viene en la carga ${formatUploadNumber(conflict.dataUploadId)}. Elimina primero esa carga.`)
  }
  await markUploadDeleted(id)
}

async function readUpload(fileName: string, content: Buffer): Promise<ParsedUpload> {
  return parseUploadTable(await readSpreadsheet(fileName, content))
}

async function findBlockingProblem(parsed: ParsedUpload, today: Date) {
  if (!parsed.dataDate) {
    const headerError = parsed.errors.find(error => error.row === 1)
    return headerError?.problem ?? 'El archivo no trae la fecha de los datos.'
  }
  const todayUtc = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()))
  const date = formatDataDate(parsed.dataDate)
  if (parsed.dataDate > todayUtc) return `La fecha de los datos (${date}) es posterior a hoy.`
  const existing = await findSucceededUploadByDate(parsed.dataDate)
  if (existing) {
    return `Ya existe la carga ${formatUploadNumber(existing.id)} con datos del ${date}. Elimínala antes de cargar otra con la misma fecha.`
  }
  return null
}

async function loadCatalogKeys() {
  const [products, brands] = await Promise.all([listProductNames(), listBrandNames()])
  return {
    productIds: new Map(products.map(product => [toProductKey(product.name), product.id])),
    brandIds: new Map(brands.map(brand => [toBrandKey(brand.name), brand.id]))
  }
}
