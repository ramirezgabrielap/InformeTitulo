import type { Prisma } from '../../generated/prisma/client'
import type { ProductChange, ProductChangeGroup } from '../../../shared/types/reports'
import { findLatestSucceededUpload, findPreviousSucceededUpload } from '../../repositories/dataUploadRepository'
import { countUploadedProducts, listUploadedProducts, sumInstallations } from '../../repositories/uploadedInstallationRepository'
import { compareSpanish } from '../compareSpanish'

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
    previous ? listUploadedProducts(previous.id, PAID) : Promise.resolve(null)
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
    changes: previousPaid ? compareUploads(latestPaid, previousPaid) : null
  }
}

type UploadedProduct = Awaited<ReturnType<typeof listUploadedProducts>>[number]

function compareUploads(latestRows: UploadedProduct[], previousRows: UploadedProduct[]) {
  const changes = new Map<number, ProductChange>()
  for (const { id, name, brand, installations } of previousRows) changes.set(id, { name, brand, previous: installations, current: 0 })
  for (const { id, name, brand, installations } of latestRows) {
    changes.set(id, { name, brand, previous: changes.get(id)?.previous ?? 0, current: installations })
  }
  const rows = [...changes.values()]
  const difference = (row: ProductChange) => row.current - row.previous

  return {
    increases: pickTop(rows.filter(row => difference(row) > 0), (a, b) => difference(b) - difference(a)),
    decreases: pickTop(rows.filter(row => difference(row) < 0), (a, b) => difference(a) - difference(b)),
    unchanged: pickTop(rows.filter(row => difference(row) === 0), (a, b) => b.current - a.current)
  }
}

function pickTop(rows: ProductChange[], compare: (a: ProductChange, b: ProductChange) => number): ProductChangeGroup {
  const sorted = rows.sort((a, b) => compare(a, b) || compareSpanish(a.name, b.name))
  return { rows: sorted.slice(0, TOP_CHANGES), total: rows.length }
}
