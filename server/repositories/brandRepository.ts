import type { Prisma } from '../generated/prisma/client'
import { getPrisma } from '../utils/database'

const NON_FREE_BRAND: Prisma.BrandWhereInput = {
  OR: [
    { products: { none: {} } },
    { products: { some: { OR: [{ paymentType: { not: 'FREE' } }, { paymentType: null }] } } }
  ]
}

export async function listAssignableBrands() {
  const prisma = await getPrisma()
  return prisma.brand.findMany({ where: NON_FREE_BRAND, select: { id: true, name: true } })
}

export async function countAssignableBrands(ids?: number[]) {
  const prisma = await getPrisma()
  const where = ids ? { AND: [NON_FREE_BRAND, { id: { in: ids } }] } : NON_FREE_BRAND
  return prisma.brand.count({ where })
}
