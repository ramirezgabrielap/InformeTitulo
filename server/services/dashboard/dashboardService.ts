import type { Prisma } from '../../generated/prisma/client'
import { findLastProcessedUpload, findLatestSucceededUpload, findPreviousSucceededUpload, findUploadById } from '../../repositories/dataUploadRepository'
import { listUploadedProducts, sumInstallations } from '../../repositories/uploadedInstallationRepository'
import { countBrandsWithoutSpecialist } from '../brands/brandService'
import { countPendingProducts } from '../products/productService'
import { compareProductUploads } from '../reports/compareProductUploads'
import { getSettingValue } from '../settings/settingService'
import { countSpecialistsWithoutBrands } from '../specialists/specialistService'

const TOP_UNAUTHORIZED = 5
const UNAUTHORIZED_LICENSING: Prisma.ProductWhereInput = {
  paymentType: 'PAID',
  authorization: 'UNAUTHORIZED',
  brand: { administration: 'LICENSING' }
}

const PAID: Prisma.ProductWhereInput = { paymentType: 'PAID', authorization: { not: null } }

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

export async function getUnauthorizedIndicator() {
  const latest = await findLatestSucceededUpload()
  const latestId = latest?.id ?? null
  const [paid, unauthorized, complianceMinimum] = await Promise.all([
    sumInstallations(latestId, PAID),
    sumInstallations(latestId, { paymentType: 'PAID', authorization: 'UNAUTHORIZED' }),
    getSettingValue('complianceMinimum')
  ])
  return { unauthorized, paid, complianceMinimum }
}

export async function getFailedUpload() {
  const lastProcessed = await findLastProcessedUpload()
  const upload = lastProcessed ? await findUploadById(lastProcessed.id) : null
  if (upload?.status !== 'FAILED') return null
  return { id: upload.id, dataDate: upload.dataDate, uploadedAt: upload.uploadedAt, errorCount: upload.errors.length }
}
