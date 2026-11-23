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

export async function findInstallationsByProduct(dataUploadId: number | null, productIds: number[]) {
  if (dataUploadId === null) return new Map<number, number>()
  const prisma = await getPrisma()
  const rows = await prisma.uploadedInstallation.findMany({
    where: { dataUploadId, productId: { in: productIds } },
    select: { productId: true, installations: true }
  })
  return new Map(rows.map(row => [row.productId, row.installations]))
}
