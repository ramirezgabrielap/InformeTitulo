// Vuelve a crear las cargas simuladas tomando como base la última carga simulada de la base local.
// Si hay poco software de Pago no autorizado, marca algunos productos de Pago como No autorizados hasta llegar a ~5 % de sus instalaciones.
// Nunca usar datos reales de Cencosud.
import { createHash } from 'node:crypto'
import type { PrismaClient } from '../server/generated/prisma/client'
import { createPrismaClient } from '../server/utils/database'

const FILE_PREFIX = 'Simulado Reporte Comité'
const UPLOAD_DATES = [
  ...Array.from({ length: 12 }, (_, index) => new Date(Date.UTC(2025, 10 + index, 28))),
  new Date(Date.UTC(2026, 10, 3)),
  new Date(Date.UTC(2026, 10, 17))
]
const UNCHANGED_SHARE = 0.35
const MAX_VARIATION = 0.06
const UNAUTHORIZED_DRIFT = 1.025
const NEW_PRODUCT_SHARE = 0.03
const BATCH_SIZE = 1000
const UNAUTHORIZED_TARGET_SHARE = 0.05
const MAX_UNAUTHORIZED_PRODUCT_SHARE = 0.025
const UNAUTHORIZED_PICK_SHARE = 0.4

interface SimulatedProduct {
  id: number
  installations: number
  isUnauthorizedPaid: boolean
  firstUploadIndex: number
}

function createRandom(seed: number) {
  let state = seed
  return () => {
    state = (state + 0x6D2B79F5) | 0
    let value = Math.imul(state ^ (state >>> 15), 1 | state)
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

const random = createRandom(20261123)

function formatDate(date: Date) {
  const day = String(date.getUTCDate()).padStart(2, '0')
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  return `${day}-${month}-${date.getUTCFullYear()}`
}

function previousInstallations(product: SimulatedProduct, installations: number) {
  if (random() < UNCHANGED_SHARE) return installations
  const drift = product.isUnauthorizedPaid ? UNAUTHORIZED_DRIFT : 1
  const factor = (1 + (random() * 2 - 1) * MAX_VARIATION) * drift
  return Math.max(1, Math.round(installations * factor))
}

function buildSnapshots(products: SimulatedProduct[]) {
  const snapshots = UPLOAD_DATES.map(() => new Map<number, number>())
  for (const product of products) {
    let installations = product.installations
    for (let index = UPLOAD_DATES.length - 1; index >= product.firstUploadIndex; index--) {
      snapshots[index]!.set(product.id, installations)
      installations = previousInstallations(product, installations)
    }
  }
  return snapshots
}

interface BaseProduct {
  id: number
  installations: number
  paymentType: string | null
  authorization: string | null
}

async function loadLatestSimulatedSnapshot(prisma: PrismaClient): Promise<BaseProduct[]> {
  const latest = await prisma.dataUpload.findFirst({
    where: { fileName: { startsWith: FILE_PREFIX }, status: 'SUCCEEDED' },
    orderBy: { dataDate: 'desc' },
    select: { id: true }
  })
  if (!latest) throw new Error('No hay cargas simuladas en la base para usar como base.')
  const rows = await prisma.uploadedInstallation.findMany({
    where: { dataUploadId: latest.id, installations: { gt: 0 } },
    select: { installations: true, product: { select: { id: true, paymentType: true, authorization: true } } }
  })
  return rows.map(({ installations, product }) => ({ ...product, installations }))
}

async function markUnauthorizedPaidProducts(prisma: PrismaClient, catalog: BaseProduct[]) {
  const paid = catalog
    .filter(product => product.paymentType === 'PAID')
    .sort((a, b) => b.installations - a.installations || a.id - b.id)
  const paidTotal = paid.reduce((total, product) => total + product.installations, 0)
  let unauthorized = paid
    .filter(product => product.authorization === 'UNAUTHORIZED')
    .reduce((total, product) => total + product.installations, 0)
  const ids: number[] = []
  const candidates = paid.filter(product => product.installations <= paidTotal * MAX_UNAUTHORIZED_PRODUCT_SHARE)
  for (const product of candidates) {
    if (unauthorized >= paidTotal * UNAUTHORIZED_TARGET_SHARE) break
    if (product.authorization === 'UNAUTHORIZED' || random() >= UNAUTHORIZED_PICK_SHARE) continue
    ids.push(product.id)
    unauthorized += product.installations
  }
  await prisma.product.updateMany({ where: { id: { in: ids } }, data: { authorization: 'UNAUTHORIZED' } })
  for (const product of catalog) if (ids.includes(product.id)) product.authorization = 'UNAUTHORIZED'
  return ids.length
}

async function saveUpload(prisma: PrismaClient, userId: number, dataDate: Date, snapshot: Map<number, number>) {
  const rows = [...snapshot].map(([productId, installations]) => ({ productId, installations }))
  const fileHash = createHash('sha256').update(JSON.stringify(rows)).digest('hex')
  const upload = await prisma.dataUpload.create({
    data: {
      dataDate,
      uploadedAt: new Date(dataDate.getTime() + 2 * 24 * 60 * 60 * 1000),
      fileName: `${FILE_PREFIX} ${formatDate(dataDate)}.csv`,
      fileHash,
      status: 'SUCCEEDED',
      userId
    }
  })
  for (let start = 0; start < rows.length; start += BATCH_SIZE) {
    await prisma.uploadedInstallation.createMany({
      data: rows.slice(start, start + BATCH_SIZE).map(row => ({ ...row, dataUploadId: upload.id }))
    })
  }
  return rows.length
}

async function main() {
  const prisma = await createPrismaClient()
  try {
    const user = await prisma.user.findFirst({ orderBy: { id: 'asc' }, select: { id: true } })
    if (!user) throw new Error('No hay usuarios en la base: inicia sesión al menos una vez antes de simular cargas.')

    const catalog = await loadLatestSimulatedSnapshot(prisma)
    const marked = await markUnauthorizedPaidProducts(prisma, catalog)
    console.log(`Productos de Pago marcados como No autorizados: ${marked}`)
    const deleted = await prisma.dataUpload.deleteMany({ where: { fileName: { startsWith: FILE_PREFIX } } })
    const products = catalog.map(product => ({
      id: product.id,
      installations: product.installations,
      isUnauthorizedPaid: product.paymentType === 'PAID' && product.authorization === 'UNAUTHORIZED',
      firstUploadIndex: random() < NEW_PRODUCT_SHARE ? 1 + Math.floor(random() * (UPLOAD_DATES.length - 1)) : 0
    }))

    const snapshots = buildSnapshots(products)
    for (const [index, dataDate] of UPLOAD_DATES.entries()) {
      const rows = await saveUpload(prisma, user.id, dataDate, snapshots[index]!)
      console.log(`Carga ${formatDate(dataDate)}: ${rows} productos`)
    }
    console.log(`Listo: ${UPLOAD_DATES.length} cargas simuladas (se reemplazaron ${deleted.count}).`)
  } finally {
    await prisma.$disconnect()
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
