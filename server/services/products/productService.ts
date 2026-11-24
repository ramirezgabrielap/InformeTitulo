import type { Prisma } from '../../generated/prisma/client'
import type { ProductInput, ProductListQuery } from '../../../shared/schemas/productSchema'
import { findBrandById } from '../../repositories/brandRepository'
import { findLatestSucceededUploadId } from '../../repositories/dataUploadRepository'
import {
  countProducts, deleteProductById, findProductById, findProductByName, insertProduct, listProductsPage, updateProductById
} from '../../repositories/productRepository'
import { findInstallationsByProduct, sumInstallations } from '../../repositories/uploadedInstallationRepository'
import { ServiceError } from '../serviceError'

const PENDING: Prisma.ProductWhereInput = { OR: [{ paymentType: null }, { authorization: null }] }
const CLASSIFIED: Prisma.ProductWhereInput = { paymentType: { not: null }, authorization: { not: null } }

export async function getProducts(query: ProductListQuery) {
  const [{ rows, total }, dataUploadId] = await Promise.all([
    listProductsPage(buildFilter(query), query.isDescending, (query.page - 1) * query.pageSize, query.pageSize),
    findLatestSucceededUploadId()
  ])
  const installations = await findInstallationsByProduct(dataUploadId, rows.map(row => row.id))
  return { rows: rows.map(row => ({ ...row, installations: installations.get(row.id) ?? 0 })), total }
}

export async function getProductIndicators() {
  const dataUploadId = await findLatestSucceededUploadId()
  const [products, paid, authorized, unauthorized, installations, paidInstallations] = await Promise.all([
    countProducts(),
    countProducts({ paymentType: 'PAID' }),
    countProducts({ authorization: 'AUTHORIZED' }),
    countProducts({ authorization: 'UNAUTHORIZED' }),
    sumInstallations(dataUploadId),
    sumInstallations(dataUploadId, { paymentType: 'PAID' })
  ])
  return { products, paid, authorized, unauthorized, installations, paidInstallations }
}

export function countPendingProducts() {
  return countProducts(PENDING)
}

export async function createProduct(input: ProductInput) {
  await ensureNameIsFree(input.name)
  await ensureBrandExists(input.brandId)
  return insertProduct(input)
}

export async function updateProduct(id: number, input: ProductInput) {
  await ensureProductExists(id)
  await ensureNameIsFree(input.name, id)
  await ensureBrandExists(input.brandId)
  return updateProductById(id, input)
}

export async function deleteProduct(id: number) {
  await ensureProductExists(id)
  await deleteProductById(id)
}

function buildFilter({ search, brandId, paymentType, authorization, classification }: ProductListQuery) {
  const conditions: Prisma.ProductWhereInput[] = []
  if (search) conditions.push({ OR: [{ name: { contains: search } }, { brand: { name: { contains: search } } }] })
  if (brandId) conditions.push({ brandId })
  if (paymentType) conditions.push({ paymentType })
  if (authorization) conditions.push({ authorization })
  if (classification) conditions.push(classification === 'pending' ? PENDING : CLASSIFIED)
  return { AND: conditions }
}

async function ensureProductExists(id: number) {
  if (!await findProductById(id)) throw new ServiceError('notFound', 'El producto no existe.')
}

async function ensureNameIsFree(name: string, ownerId?: number) {
  const product = await findProductByName(name)
  if (product && product.id !== ownerId) throw new ServiceError('nameInUse', 'Ya existe un producto con ese nombre.')
}

async function ensureBrandExists(brandId: number) {
  if (!await findBrandById(brandId)) throw new ServiceError('brandNotFound', 'La marca elegida no existe.')
}
