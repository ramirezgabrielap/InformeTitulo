import type { Administration, Prisma } from '../generated/prisma/client'
import { getPrisma } from '../utils/database'

export const NON_FREE_BRAND: Prisma.BrandWhereInput = {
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

const FREE_PRODUCT: Prisma.ProductWhereInput = { paymentType: 'FREE' }

const BRAND_FIELDS = {
  id: true,
  name: true,
  administration: true,
  logo: true,
  specialist: { select: { id: true, name: true, lastName: true } },
  _count: { select: { products: true } }
} as const

interface BrandData {
  name: string
  administration: Administration
  specialistId: number | null
}

export async function listBrands() {
  const prisma = await getPrisma()
  const [brands, freeProducts] = await Promise.all([
    prisma.brand.findMany({ select: BRAND_FIELDS }),
    prisma.product.groupBy({ by: ['brandId'], where: FREE_PRODUCT, _count: true })
  ])
  const freeCountByBrand = new Map(freeProducts.map(group => [group.brandId, group._count]))
  return brands.map(({ _count, ...brand }) => toBrandRow(brand, _count.products, freeCountByBrand.get(brand.id) ?? 0))
}

export async function findBrandById(id: number) {
  const prisma = await getPrisma()
  const brand = await prisma.brand.findUnique({ where: { id }, select: BRAND_FIELDS })
  if (!brand) return null
  const freeProducts = await prisma.product.count({ where: { ...FREE_PRODUCT, brandId: id } })
  const { _count, ...fields } = brand
  return toBrandRow(fields, _count.products, freeProducts)
}

export async function listPaidBrandIds() {
  const prisma = await getPrisma()
  const groups = await prisma.product.groupBy({ by: ['brandId'], where: { paymentType: 'PAID' } })
  return groups.map(group => group.brandId)
}

export async function listBrandNames() {
  const prisma = await getPrisma()
  return prisma.brand.findMany({ select: { id: true, name: true } })
}

export async function insertBrand(data: BrandData) {
  const prisma = await getPrisma()
  return prisma.brand.create({ data, select: { id: true } })
}

export async function updateBrandById(id: number, data: BrandData) {
  const prisma = await getPrisma()
  return prisma.brand.update({ where: { id }, data, select: { id: true } })
}

export async function deleteBrandById(id: number) {
  const prisma = await getPrisma()
  await prisma.brand.delete({ where: { id } })
}

function toBrandRow<T>(brand: T, productCount: number, freeProducts: number) {
  return { ...brand, productCount, isFree: productCount > 0 && freeProducts === productCount }
}

export async function updateBrandLogo(id: number, logo: string | null) {
  const prisma = await getPrisma()
  await prisma.brand.update({ where: { id }, data: { logo } })
}

export async function listBrandIdsCreatedSince(dataDate: Date) {
  const prisma = await getPrisma()
  const brands = await prisma.brand.findMany({
    where: { createdInUpload: { status: 'SUCCEEDED', dataDate: { gte: dataDate } } },
    select: { id: true }
  })
  return new Set(brands.map(brand => brand.id))
}
