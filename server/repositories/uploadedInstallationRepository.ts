import type { Prisma } from '../generated/prisma/client'
import { getPrisma } from '../utils/database'

export async function sumInstallations(dataUploadId: number | null, product: Prisma.ProductWhereInput = {}) {
  if (dataUploadId === null) return 0
  const prisma = await getPrisma()
  const result = await prisma.uploadedInstallation.aggregate({ where: { dataUploadId, product }, _sum: { installations: true } })
  return result._sum.installations ?? 0
}

export async function sumInstallationsByBrand(dataUploadId: number | null, product: Prisma.ProductWhereInput = {}) {
  const totals = new Map<number, number>()
  if (dataUploadId === null) return totals
  const prisma = await getPrisma()
  const rows = await prisma.uploadedInstallation.findMany({
    where: { dataUploadId, product },
    select: { installations: true, product: { select: { brandId: true } } }
  })
  for (const { installations, product: { brandId } } of rows) totals.set(brandId, (totals.get(brandId) ?? 0) + installations)
  return totals
}

export async function countUploadedProducts(dataUploadId: number | null, product: Prisma.ProductWhereInput = {}) {
  if (dataUploadId === null) return 0
  const prisma = await getPrisma()
  return prisma.uploadedInstallation.count({ where: { dataUploadId, product } })
}

export async function listUploadedProducts(dataUploadId: number | null, product: Prisma.ProductWhereInput = {}) {
  if (dataUploadId === null) return []
  const prisma = await getPrisma()
  const rows = await prisma.uploadedInstallation.findMany({
    where: { dataUploadId, product },
    select: { installations: true, product: { select: { id: true, name: true, paymentType: true, authorization: true, brand: { select: { name: true } } } } }
  })
  return rows.map(({ installations, product: { brand, ...product } }) => ({ ...product, brand: brand.name, installations }))
}

export async function findInstallationsByProduct(dataUploadId: number | null, productIds: number[]) {
  if (dataUploadId === null) return new Map<number, number>()
  const prisma = await getPrisma()
  const rows = await prisma.uploadedInstallation.findMany({
    where: { dataUploadId, productId: { in: productIds } },
    select: { productId: true, installations: true }
  })
  return new Map(rows.map(row => [row.productId, row.installations]))
}

export async function summarizeUpload(dataUploadId: number) {
  const prisma = await getPrisma()
  const [totals, brands, newProducts, pendingNewProducts] = await Promise.all([
    prisma.uploadedInstallation.aggregate({ where: { dataUploadId }, _count: true, _sum: { installations: true } }),
    prisma.brand.count({ where: { products: { some: { uploadedInstallations: { some: { dataUploadId } } } } } }),
    prisma.product.count({ where: { createdInUploadId: dataUploadId } }),
    prisma.product.count({ where: { createdInUploadId: dataUploadId, OR: [{ paymentType: null }, { authorization: null }] } })
  ])
  return { products: totals._count, brands, installations: totals._sum.installations ?? 0, newProducts, pendingNewProducts }
}

export async function countMissingProducts(dataUploadId: number, previousUploadId: number | null) {
  if (previousUploadId === null) return 0
  const prisma = await getPrisma()
  return prisma.uploadedInstallation.count({
    where: { dataUploadId: previousUploadId, product: { uploadedInstallations: { none: { dataUploadId } } } }
  })
}

export async function listSnapshotPage(dataUploadId: number, search: string, skip: number, take: number) {
  const prisma = await getPrisma()
  const where: Prisma.UploadedInstallationWhereInput = {
    dataUploadId,
    ...(search && { product: { OR: [{ name: { contains: search } }, { brand: { name: { contains: search } } }] } })
  }
  const [rows, total] = await Promise.all([
    prisma.uploadedInstallation.findMany({
      where,
      select: {
        installations: true,
        product: { select: { id: true, name: true, createdInUploadId: true, brand: { select: { name: true, createdInUploadId: true } } } }
      },
      orderBy: [{ installations: 'desc' }, { product: { name: 'asc' } }],
      skip,
      take
    }),
    prisma.uploadedInstallation.count({ where })
  ])
  return { rows, total }
}

export async function listSnapshotProductNames(dataUploadId: number | null) {
  if (dataUploadId === null) return []
  const prisma = await getPrisma()
  const rows = await prisma.uploadedInstallation.findMany({ where: { dataUploadId }, select: { product: { select: { name: true } } } })
  return rows.map(row => row.product.name)
}
