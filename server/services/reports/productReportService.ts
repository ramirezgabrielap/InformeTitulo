import type { Prisma } from '../../generated/prisma/client'
import { findLatestSucceededUpload, findPreviousSucceededUpload } from '../../repositories/dataUploadRepository'
import { countUploadedProducts, listUploadedProducts, sumInstallations } from '../../repositories/uploadedInstallationRepository'
import { compareSpanish } from '../compareSpanish'
import { compareProductUploads } from './compareProductUploads'

const TOP_PRODUCTS = 15
const TOP_CHANGES = 10
const PAID: Prisma.ProductWhereInput = { paymentType: 'PAID', authorization: { not: null } }

export async function getProductReport() {
  const latest = await findLatestSucceededUpload()
  const latestId = latest?.id ?? null
  const previous = latest ? await findPreviousSucceededUpload(latest.dataDate) : null
  const [products, paidProducts, installations, paidInstallations, latestPaid, previousPaid] = await Promise.all([
    countUploadedProducts(latestId),
    countUploadedProducts(latestId, PAID),
    sumInstallations(latestId),
    sumInstallations(latestId, PAID),
    listUploadedProducts(latestId, PAID),
    previous ? listUploadedProducts(previous.id, PAID) : null
  ])

  const topPaidProducts = [...latestPaid]
    .sort((a, b) => b.installations - a.installations || compareSpanish(a.name, b.name))
    .slice(0, TOP_PRODUCTS)
    .map(({ name, brand, installations }) => ({ name, brand, installations }))

  return {
    latestDate: latest?.dataDate ?? null,
    previousDate: previous?.dataDate ?? null,
    products: { total: products, paid: paidProducts },
    installations: { total: installations, paid: paidInstallations },
    topPaidProducts,
    changes: previousPaid ? compareProductUploads(latestPaid, previousPaid, TOP_CHANGES) : null
  }
}
