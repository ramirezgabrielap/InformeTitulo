import { findLatestSucceededUpload } from '../../repositories/dataUploadRepository'
import { sumInstallationsByBrand } from '../../repositories/uploadedInstallationRepository'
import { getSpecialists } from '../specialists/specialistService'

export async function getSpecialistReport() {
  const latest = await findLatestSucceededUpload()
  const dataUploadId = latest?.id ?? null
  const [specialists, paidInstallations] = await Promise.all([
    getSpecialists(),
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

  return {
    latestDate: latest?.dataDate ?? null,
    withoutBrands: rows.filter(row => row.brands === 0).length,
    totalBrands: rows.reduce((total, row) => total + row.brands, 0),
    totalPaidInstallations: rows.reduce((total, row) => total + row.paidInstallations, 0),
    specialists: rows
  }
}
