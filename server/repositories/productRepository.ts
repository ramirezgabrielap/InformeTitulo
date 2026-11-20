import type { Prisma } from '../generated/prisma/client'
import { getPrisma } from '../utils/database'
import type { ProductInput } from '../../shared/schemas/productSchema'

const PRODUCT_FIELDS = {
  id: true,
  name: true,
  paymentType: true,
  authorization: true,
  installations: true,
  brand: { select: { id: true, name: true } }
} as const

export async function listProductsPage(where: Prisma.ProductWhereInput, isDescending: boolean, skip: number, take: number) {
  const prisma = await getPrisma()
  const [rows, total] = await Promise.all([
    prisma.product.findMany({ where, select: PRODUCT_FIELDS, orderBy: { name: isDescending ? 'desc' : 'asc' }, skip, take }),
    prisma.product.count({ where })
  ])
  return { rows, total }
}

export async function countProducts(where: Prisma.ProductWhereInput = {}) {
  const prisma = await getPrisma()
  return prisma.product.count({ where })
}

export async function sumInstallations(where: Prisma.ProductWhereInput = {}) {
  const prisma = await getPrisma()
  const result = await prisma.product.aggregate({ where, _sum: { installations: true } })
  return result._sum.installations ?? 0
}

export async function findProductById(id: number) {
  const prisma = await getPrisma()
  return prisma.product.findUnique({ where: { id }, select: PRODUCT_FIELDS })
}

export async function findProductByName(name: string) {
  const prisma = await getPrisma()
  return prisma.product.findUnique({ where: { name }, select: { id: true } })
}

export async function insertProduct(data: ProductInput) {
  const prisma = await getPrisma()
  return prisma.product.create({ data, select: { id: true } })
}

export async function updateProductById(id: number, data: ProductInput) {
  const prisma = await getPrisma()
  return prisma.product.update({ where: { id }, data, select: { id: true } })
}

export async function deleteProductById(id: number) {
  const prisma = await getPrisma()
  await prisma.product.delete({ where: { id } })
}

export async function sumInstallationsByBrand(where: Prisma.ProductWhereInput = {}) {
  const prisma = await getPrisma()
  const groups = await prisma.product.groupBy({ by: ['brandId'], where, _sum: { installations: true } })
  return new Map(groups.map(group => [group.brandId, group._sum.installations ?? 0]))
}
