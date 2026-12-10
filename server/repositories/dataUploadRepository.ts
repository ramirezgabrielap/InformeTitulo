import type { Prisma } from '../generated/prisma/client'
import type { UploadRowError } from '../../shared/types/dataUploads'
import { getPrisma } from '../utils/database'

const BATCH_SIZE = 500
const LATEST_FIRST = [{ dataDate: 'desc' }, { id: 'desc' }] satisfies Prisma.DataUploadOrderByWithRelationInput[]

const UPLOAD_FIELDS = {
  id: true,
  dataDate: true,
  uploadedAt: true,
  status: true,
  user: { select: { name: true } },
  _count: { select: { installations: true } }
} as const

export interface NewUpload {
  dataDate: Date
  fileName: string
  fileHash: string
  userId: number
}

export interface SnapshotRow {
  product: string
  productKey: string
  brand: string
  brandKey: string
  installations: number
}

export async function findLatestSucceededUploadId() {
  const prisma = await getPrisma()
  const upload = await prisma.dataUpload.findFirst({ where: { status: 'SUCCEEDED' }, orderBy: LATEST_FIRST, select: { id: true } })
  return upload?.id ?? null
}

export async function findLatestSucceededUpload() {
  const prisma = await getPrisma()
  return prisma.dataUpload.findFirst({ where: { status: 'SUCCEEDED' }, orderBy: LATEST_FIRST, select: { id: true, dataDate: true } })
}

export async function findPreviousSucceededUpload(dataDate: Date) {
  const prisma = await getPrisma()
  return prisma.dataUpload.findFirst({
    where: { status: 'SUCCEEDED', dataDate: { lt: dataDate } },
    orderBy: LATEST_FIRST,
    select: { id: true, dataDate: true }
  })
}

export async function findPreviousSucceededUploadId(dataDate: Date) {
  const upload = await findPreviousSucceededUpload(dataDate)
  return upload?.id ?? null
}

export async function listSucceededUploads() {
  const prisma = await getPrisma()
  return prisma.dataUpload.findMany({ where: { status: 'SUCCEEDED' }, orderBy: LATEST_FIRST, select: { id: true, dataDate: true } })
}

export async function findSucceededUploadByDate(dataDate: Date) {
  const prisma = await getPrisma()
  return prisma.dataUpload.findFirst({ where: { status: 'SUCCEEDED', dataDate }, select: { id: true } })
}

export async function findSucceededUploadByHash(fileHash: string) {
  const prisma = await getPrisma()
  return prisma.dataUpload.findFirst({ where: { status: 'SUCCEEDED', fileHash }, orderBy: LATEST_FIRST, select: { id: true, dataDate: true } })
}

export async function findLastProcessedUpload() {
  const prisma = await getPrisma()
  return prisma.dataUpload.findFirst({
    where: { status: { not: 'DELETED' } },
    orderBy: [{ uploadedAt: 'desc' }, { id: 'desc' }],
    select: { id: true }
  })
}

export async function listUploadsPage(where: Prisma.DataUploadWhereInput, skip: number, take: number) {
  const prisma = await getPrisma()
  const [rows, total] = await Promise.all([
    prisma.dataUpload.findMany({ where, select: UPLOAD_FIELDS, orderBy: LATEST_FIRST, skip, take }),
    prisma.dataUpload.count({ where })
  ])
  return { rows, total }
}

export async function listUploadMonths() {
  const prisma = await getPrisma()
  return prisma.dataUpload.findMany({ select: { dataDate: true }, distinct: ['dataDate'], orderBy: { dataDate: 'desc' } })
}

export async function findUploadById(id: number) {
  const prisma = await getPrisma()
  return prisma.dataUpload.findUnique({
    where: { id },
    select: { ...UPLOAD_FIELDS, errors: { select: { row: true, column: true, problem: true }, orderBy: [{ row: 'asc' }, { id: 'asc' }] } }
  })
}

export async function insertFailedUpload(upload: NewUpload, errors: UploadRowError[]) {
  const prisma = await getPrisma()
  return prisma.dataUpload.create({
    data: { ...upload, status: 'FAILED', errors: { create: errors } },
    select: { id: true }
  })
}

export async function insertSucceededUpload(
  upload: NewUpload, rows: SnapshotRow[], productIds: Map<string, number>, brandIds: Map<string, number>
) {
  const prisma = await getPrisma()
  return prisma.$transaction(async (transaction) => {
    const { id } = await transaction.dataUpload.create({ data: { ...upload, status: 'SUCCEEDED' }, select: { id: true } })

    const newBrands = uniqueBy(rows.filter(row => !brandIds.has(row.brandKey)), row => row.brandKey)
    for (const batch of chunk(newBrands)) {
      const created = await transaction.brand.createManyAndReturn({
        data: batch.map(row => ({ name: row.brand, createdInUploadId: id })),
        select: { id: true }
      })
      batch.forEach((row, index) => brandIds.set(row.brandKey, created[index]!.id))
    }

    const newProducts = rows.filter(row => !productIds.has(row.productKey))
    for (const batch of chunk(newProducts)) {
      const created = await transaction.product.createManyAndReturn({
        data: batch.map(row => ({ name: row.product, brandId: brandIds.get(row.brandKey)!, createdInUploadId: id })),
        select: { id: true }
      })
      batch.forEach((row, index) => productIds.set(row.productKey, created[index]!.id))
    }

    for (const batch of chunk(rows)) {
      await transaction.uploadedInstallation.createMany({
        data: batch.map(row => ({ dataUploadId: id, productId: productIds.get(row.productKey)!, installations: row.installations }))
      })
    }
    return { id }
  })
}

export async function findCreatedItemsInOtherUploads(id: number) {
  const prisma = await getPrisma()
  return prisma.uploadedInstallation.findFirst({
    where: {
      dataUploadId: { not: id },
      dataUpload: { status: 'SUCCEEDED' },
      product: { OR: [{ createdInUploadId: id }, { brand: { createdInUploadId: id } }] }
    },
    orderBy: { dataUploadId: 'asc' },
    select: { dataUploadId: true, product: { select: { name: true, createdInUploadId: true, brand: { select: { name: true } } } } }
  })
}

export async function countUploadsByUser(userId: number) {
  const prisma = await getPrisma()
  return prisma.dataUpload.count({ where: { userId } })
}

export async function markUploadDeleted(id: number) {
  const prisma = await getPrisma()
  await prisma.$transaction([
    prisma.uploadedInstallation.deleteMany({ where: { dataUploadId: id } }),
    prisma.product.deleteMany({ where: { createdInUploadId: id } }),
    prisma.brand.deleteMany({ where: { createdInUploadId: id, products: { none: {} } } }),
    prisma.dataUpload.update({ where: { id }, data: { status: 'DELETED' } })
  ])
}

function chunk<T>(items: T[]) {
  const batches: T[][] = []
  for (let start = 0; start < items.length; start += BATCH_SIZE) batches.push(items.slice(start, start + BATCH_SIZE))
  return batches
}

function uniqueBy<T>(items: T[], getKey: (item: T) => string) {
  const unique = new Map<string, T>()
  for (const item of items) if (!unique.has(getKey(item))) unique.set(getKey(item), item)
  return [...unique.values()]
}
