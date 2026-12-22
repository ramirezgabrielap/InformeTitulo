import type { Administration, Prisma } from '../../generated/prisma/client'
import type { ManagementBrandsSummary, ManagementExternalBrand, ManagementSpecialistRow } from '../../../shared/types/reports'
import { listBrandIdsCreatedSince, listBrands } from '../../repositories/brandRepository'
import { findLatestSucceededUpload } from '../../repositories/dataUploadRepository'
import { sumInstallationsByBrand } from '../../repositories/uploadedInstallationRepository'
import { compareSpanish } from '../compareSpanish'
import { getSpecialists } from '../specialists/specialistService'
import { toMonthKey } from '../../utils/monthKey'
import { findPreviousMonthlyClose } from './monthlyCloseService'

const TOP_GAPS = 5
const PAID: Prisma.ProductWhereInput = { paymentType: 'PAID', authorization: { not: null } }
const UNAUTHORIZED: Prisma.ProductWhereInput = { paymentType: 'PAID', authorization: 'UNAUTHORIZED' }

type Totals = Map<number, number>

function sum(values: Iterable<number>) {
  let total = 0
  for (const value of values) total += value
  return total
}

function byUnauthorized<T extends { name: string, installations: number, unauthorized: number }>(a: T, b: T) {
  return b.unauthorized - a.unauthorized || b.installations - a.installations || compareSpanish(a.name, b.name)
}

interface BrandFigures {
  administration: Administration | null
  installations: number
  unauthorized: number
}

function summarizeBrands(brands: BrandFigures[]): ManagementBrandsSummary {
  const licensing = brands.filter(brand => brand.administration === 'LICENSING')
  const external = brands.filter(brand => brand.administration === 'EXTERNAL')
  const pending = brands.filter(brand => brand.administration === null)
  return {
    licensingBrands: licensing.length,
    externalBrands: external.length,
    pendingBrands: pending.length,
    installations: sum(brands.map(brand => brand.installations)),
    licensingUnauthorized: sum(licensing.map(brand => brand.unauthorized)),
    externalUnauthorized: sum(external.map(brand => brand.unauthorized)),
    pendingUnauthorized: sum(pending.map(brand => brand.unauthorized)),
    unauthorized: sum(brands.map(brand => brand.unauthorized))
  }
}

export async function getManagementReport() {
  const latest = await findLatestSucceededUpload()
  if (!latest) return null
  const month = toMonthKey(latest.dataDate)
  const previousClose = await findPreviousMonthlyClose(month)
  const [allBrands, specialists, paid, unauthorized, previousPaid, previousUnauthorized, newBrandIds] = await Promise.all([
    listBrands(),
    getSpecialists(),
    sumInstallationsByBrand(latest.id, PAID),
    sumInstallationsByBrand(latest.id, UNAUTHORIZED),
    sumInstallationsByBrand(previousClose?.dataUploadId ?? null, PAID),
    sumInstallationsByBrand(previousClose?.dataUploadId ?? null, UNAUTHORIZED),
    listBrandIdsCreatedSince(new Date(`${month}-01T00:00:00Z`))
  ])

  const managedBrands = allBrands
    .filter(brand => !brand.isFree)
    .map(brand => ({
      id: brand.id,
      name: brand.name,
      administration: brand.administration,
      specialistId: brand.specialist?.id ?? null,
      specialist: brand.specialist ? `${brand.specialist.name} ${brand.specialist.lastName}` : null,
      installations: paid.get(brand.id) ?? 0,
      unauthorized: unauthorized.get(brand.id) ?? 0
    }))
  const brands = managedBrands.filter(brand => brand.administration !== null)
  const detailBrands = managedBrands.filter(brand => brand.administration !== null || brand.specialistId !== null || paid.has(brand.id))
  const external = brands.filter(brand => brand.administration === 'EXTERNAL')
  const externalWithoutSpecialist = external.filter(brand => brand.specialistId === null)

  const specialistRows: ManagementSpecialistRow[] = specialists
    .map(specialist => ({
      name: `${specialist.name} ${specialist.lastName}`,
      ...summarizeBrands(detailBrands.filter(brand => brand.specialistId === specialist.id))
    }))
    .sort(byUnauthorized)

  const externalBrands: ManagementExternalBrand[] = external
    .map(brand => ({
      name: brand.name,
      specialist: brand.specialist,
      installations: brand.installations,
      unauthorized: brand.unauthorized,
      previous: previousPaid.has(brand.id) || brand.installations === 0 ? previousUnauthorized.get(brand.id) ?? 0 : null
    }))
    .sort(byUnauthorized)

  const sortedWithoutSpecialist = [...externalWithoutSpecialist].sort(byUnauthorized)

  return {
    latestDate: latest.dataDate,
    previousMonth: previousClose?.month ?? null,
    previousDataDate: previousClose?.dataDate ?? null,
    indicators: {
      brands: brands.length,
      licensingBrands: brands.length - external.length,
      externalBrands: external.length,
      paidInstallations: sum(paid.values()),
      externalInstallations: sum(external.map(brand => brand.installations)),
      unauthorized: sum(unauthorized.values()),
      externalUnauthorized: sum(external.map(brand => brand.unauthorized)),
      externalWithoutSpecialist: externalWithoutSpecialist.length,
      externalWithoutSpecialistUnauthorized: sum(externalWithoutSpecialist.map(brand => brand.unauthorized))
    },
    specialists: specialistRows,
    withoutSpecialist: summarizeBrands(detailBrands.filter(brand => brand.specialistId === null)),
    externalBrands,
    gaps: {
      withoutSpecialist: sortedWithoutSpecialist.slice(0, TOP_GAPS).map(({ name, unauthorized }) => ({ name, unauthorized })),
      newWithoutSpecialist: sortedWithoutSpecialist
        .filter(brand => newBrandIds.has(brand.id))
        .map(({ name, unauthorized }) => ({ name, unauthorized })),
      specialistsWithoutBrands: specialistRows
        .filter(row => row.licensingBrands + row.externalBrands + row.pendingBrands === 0)
        .map(row => row.name)
        .sort(compareSpanish)
    }
  }
}
