import { listBrands } from '../../repositories/brandRepository'
import { findLatestSucceededUpload } from '../../repositories/dataUploadRepository'
import { sumInstallationsByBrand } from '../../repositories/uploadedInstallationRepository'
import { getSpecialists } from '../specialists/specialistService'

export async function getSpecialistReport() {
  const latest = await findLatestSucceededUpload()
  const dataUploadId = latest?.id ?? null
  const [specialists, brands, paidInstallations] = await Promise.all([
    getSpecialists(),
    listBrands(),
    sumInstallationsByBrand(dataUploadId, { paymentType: 'PAID' })
  ])
  const rows = specialists
    .map(specialist => ({
      name: specialist.name,
      lastName: specialist.lastName,
      email: specialist.email,
      brands: specialist.brands.length,
      paidInstallations: specialist.brands.reduce((total, brand) => total + (paidInstallations.get(brand.id) ?? 0), 0)
    }))
    .sort((a, b) => b.brands - a.brands)

  const unassigned = brands.filter(brand => !brand.isFree && !brand.specialist)
  const externalBrands = unassigned.filter(brand => brand.administration === 'EXTERNAL')
  const pendingBrands = unassigned.filter(brand => brand.administration === null && paidInstallations.has(brand.id))
  const sumPaid = (list: typeof brands) => list.reduce((total, brand) => total + (paidInstallations.get(brand.id) ?? 0), 0)
  const withoutSpecialist = {
    externalBrands: externalBrands.length,
    pendingBrands: pendingBrands.length,
    externalPaidInstallations: sumPaid(externalBrands),
    pendingPaidInstallations: sumPaid(pendingBrands)
  }

  return {
    latestDate: latest?.dataDate ?? null,
    withoutBrands: rows.filter(row => row.brands === 0).length,
    totalBrands: rows.reduce((total, row) => total + row.brands, 0) + withoutSpecialist.externalBrands + withoutSpecialist.pendingBrands,
    totalPaidInstallations: rows.reduce((total, row) => total + row.paidInstallations, 0)
      + withoutSpecialist.externalPaidInstallations + withoutSpecialist.pendingPaidInstallations,
    specialists: rows,
    withoutSpecialist
  }
}
