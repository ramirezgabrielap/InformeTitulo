import type { Prisma } from '../../generated/prisma/client'
import type {
  CommitteeBrandRow, CommitteeMetric, CommitteeNewProduct, CommitteeProductRow
} from '../../../shared/types/reports'
import { countUploadedProducts, listUploadedProducts, sumInstallations } from '../../repositories/uploadedInstallationRepository'
import { shiftMonthKey } from '../../utils/monthKey'
import { compareSpanish } from '../compareSpanish'
import { ServiceError } from '../serviceError'
import { compareProductUploads } from './compareProductUploads'
import {
  findMonthlyClose, findPreviousMonthlyClose, isPreliminaryMonth, listMonthlyCloseSeries, listMonthlyCloses
} from './monthlyCloseService'

const TOP_RANKING = 10
const TOP_MOVEMENTS = 5
const CLASSIFIED: Prisma.ProductWhereInput = { authorization: { not: null } }
const PAID: Prisma.ProductWhereInput = { paymentType: 'PAID', ...CLASSIFIED }
const UNAUTHORIZED: Prisma.ProductWhereInput = { paymentType: 'PAID', authorization: 'UNAUTHORIZED' }
const PENDING: Prisma.ProductWhereInput = { OR: [{ paymentType: null }, { authorization: null }] }

type UploadedProduct = Awaited<ReturnType<typeof listUploadedProducts>>[number]
type CloseSummary = Awaited<ReturnType<typeof summarizeClose>>

export async function getCommitteeMonths() {
  const closes = await listMonthlyCloses()
  return closes.map(({ month }) => ({ month, isPreliminary: isPreliminaryMonth(month) }))
}

export async function getCommitteeReport(month?: string) {
  const close = month ? await findMonthlyClose(month) : (await listMonthlyCloses())[0] ?? null
  if (!close && month) throw new ServiceError('notFound', 'No hay un cierre para ese mes.')
  if (!close) return null

  const isPreliminary = isPreliminaryMonth(close.month)
  const previousClose = await findPreviousMonthlyClose(close.month)
  const [current, previous, evolution, paymentTypes, pending] = await Promise.all([
    summarizeClose(close.dataUploadId),
    previousClose ? summarizeClose(previousClose.dataUploadId) : null,
    getEvolution(close.month),
    getPaymentTypes(close.dataUploadId),
    isPreliminary ? getPending(close.dataUploadId) : null
  ])
  const compare = (pick: (summary: CloseSummary) => number): CommitteeMetric =>
    ({ current: pick(current), previous: previous ? pick(previous) : null })

  return {
    month: close.month,
    isPreliminary,
    dataDate: close.dataDate,
    previousMonth: shiftMonthKey(close.month, -1),
    previousDataDate: previousClose?.dataDate ?? null,
    indicators: {
      unauthorizedPercent: compare(summary => calculatePercent(summary.unauthorized, summary.paid)),
      unauthorized: compare(summary => summary.unauthorized),
      paid: compare(summary => summary.paid),
      brandsWithUnauthorized: compare(summary => groupByBrand(summary.rows).size)
    },
    pending,
    evolution,
    paymentTypes: { ...paymentTypes, paidUnauthorized: current.unauthorized, paidAuthorized: paymentTypes.paid - current.unauthorized },
    unauthorizedProducts: current.rows.length,
    topBrands: rankBrands(current, previous),
    topProducts: rankProducts(current, previous),
    movements: previous ? getMovements(current.rows, previous.rows) : null
  }
}

async function summarizeClose(dataUploadId: number) {
  const [paid, unauthorized, rows] = await Promise.all([
    sumInstallations(dataUploadId, PAID),
    sumInstallations(dataUploadId, UNAUTHORIZED),
    listUploadedProducts(dataUploadId, UNAUTHORIZED)
  ])
  return { paid, unauthorized, rows: rows.filter(row => row.installations > 0) }
}

function calculatePercent(part: number, total: number) {
  return total > 0 ? (part / total) * 100 : 0
}

async function getEvolution(month: string) {
  const series = await listMonthlyCloseSeries(month)
  return Promise.all(series.map(async ({ month: seriesMonth, close }) => {
    if (!close) return { month: seriesMonth, percent: null }
    const [paid, unauthorized] = await Promise.all([
      sumInstallations(close.dataUploadId, PAID),
      sumInstallations(close.dataUploadId, UNAUTHORIZED)
    ])
    return { month: seriesMonth, percent: calculatePercent(unauthorized, paid) }
  }))
}

async function getPaymentTypes(dataUploadId: number) {
  const [paid, free, freemium, included] = await Promise.all([
    sumInstallations(dataUploadId, PAID),
    sumInstallations(dataUploadId, { paymentType: 'FREE', ...CLASSIFIED }),
    sumInstallations(dataUploadId, { paymentType: 'FREEMIUM', ...CLASSIFIED }),
    sumInstallations(dataUploadId, { paymentType: 'INCLUDED', ...CLASSIFIED })
  ])
  return { paid, free, freemium, included }
}

async function getPending(dataUploadId: number) {
  const [products, installations] = await Promise.all([
    countUploadedProducts(dataUploadId, PENDING),
    sumInstallations(dataUploadId, PENDING)
  ])
  return { products, installations }
}

function groupByBrand(rows: UploadedProduct[]) {
  const brands = new Map<string, { installations: number, products: number }>()
  for (const { brand, installations } of rows) {
    const total = brands.get(brand) ?? { installations: 0, products: 0 }
    brands.set(brand, { installations: total.installations + installations, products: total.products + 1 })
  }
  return brands
}

function byInstallationsThenName<T extends { name: string, installations: number }>(a: T, b: T) {
  return b.installations - a.installations || compareSpanish(a.name, b.name)
}

function rankBrands(current: CloseSummary, previous: CloseSummary | null): CommitteeBrandRow[] {
  const previousBrands = previous ? groupByBrand(previous.rows) : null
  return [...groupByBrand(current.rows)]
    .map(([name, { installations, products }]) => ({
      name,
      unauthorizedProducts: products,
      installations,
      share: calculatePercent(installations, current.unauthorized),
      previous: previousBrands?.get(name)?.installations ?? null
    }))
    .sort(byInstallationsThenName)
    .slice(0, TOP_RANKING)
}

function rankProducts(current: CloseSummary, previous: CloseSummary | null): CommitteeProductRow[] {
  const previousInstallations = new Map(previous?.rows.map(row => [row.id, row.installations]))
  return [...current.rows]
    .sort(byInstallationsThenName)
    .slice(0, TOP_RANKING)
    .map(({ id, name, brand, installations }) => ({
      name,
      brand,
      installations,
      share: calculatePercent(installations, current.unauthorized),
      previous: previousInstallations.get(id) ?? null
    }))
}

function getMovements(currentRows: UploadedProduct[], previousRows: UploadedProduct[]) {
  const previousIds = new Set(previousRows.map(row => row.id))
  const continuing = currentRows.filter(row => previousIds.has(row.id))
  const { increases, decreases } = compareProductUploads(continuing, previousRows, TOP_MOVEMENTS)
  const newRows = currentRows.filter(row => !previousIds.has(row.id)).sort(byInstallationsThenName)
  const newProducts: { rows: CommitteeNewProduct[], total: number } = {
    rows: newRows.slice(0, TOP_MOVEMENTS).map(({ name, brand, installations }) => ({ name, brand, installations })),
    total: newRows.length
  }
  return { increases, decreases, newProducts }
}
