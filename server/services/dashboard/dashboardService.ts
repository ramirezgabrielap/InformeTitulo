import type { Prisma } from '../../generated/prisma/client'
import { findLatestSucceededUpload, findPreviousSucceededUpload } from '../../repositories/dataUploadRepository'
import { listUploadedProducts } from '../../repositories/uploadedInstallationRepository'
import { countBrandsWithoutSpecialist } from '../brands/brandService'
import { countPendingProducts } from '../products/productService'
import { compareProductUploads } from '../reports/compareProductUploads'
import { countSpecialistsWithoutBrands } from '../specialists/specialistService'

const TOP_UNAUTHORIZED = 5
const UNAUTHORIZED_LICENSING: Prisma.ProductWhereInput = {
  paymentType: 'PAID',
  authorization: 'UNAUTHORIZED',
  brand: { administration: 'LICENSING' }
}

export async function getDashboardAlerts() {
  const [brandsWithoutSpecialist, specialistsWithoutBrands, pendingProducts] = await Promise.all([
    countBrandsWithoutSpecialist(),
    countSpecialistsWithoutBrands(),
    countPendingProducts()
  ])
  return { brandsWithoutSpecialist, specialistsWithoutBrands, pendingProducts }
}

export async function getLatestDataDate() {
  const upload = await findLatestSucceededUpload()
  return { dataDate: upload?.dataDate ?? null }
}

export async function getUnauthorizedChanges() {
  const latest = await findLatestSucceededUpload()
  const previous = latest ? await findPreviousSucceededUpload(latest.dataDate) : null
  if (!latest || !previous) return null
  const [latestRows, previousRows] = await Promise.all([
    listUploadedProducts(latest.id, UNAUTHORIZED_LICENSING),
    listUploadedProducts(previous.id, UNAUTHORIZED_LICENSING)
  ])
  const { increases, unchanged } = compareProductUploads(latestRows, previousRows, TOP_UNAUTHORIZED)
  return { increases, unchanged }
}
