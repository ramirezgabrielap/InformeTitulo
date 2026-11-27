import { listBrands } from '../../repositories/brandRepository'
import { findLatestSucceededUploadId } from '../../repositories/dataUploadRepository'
import { sumInstallationsByBrand } from '../../repositories/uploadedInstallationRepository'
import { isWithoutSpecialist } from '../brands/brandService'
import { compareSpanish } from '../compareSpanish'

const TOP_BRANDS = 10

export async function getBrandReport() {
  const dataUploadId = await findLatestSucceededUploadId()
  const [allBrands, paidInstallations] = await Promise.all([
    listBrands(),
    sumInstallationsByBrand(dataUploadId, { paymentType: 'PAID' })
  ])
  const brands = allBrands.filter(brand => brand.isFree || brand.administration !== null)
  const managedBrands = brands.filter(brand => !brand.isFree)
  const topPaidBrands = managedBrands
    .map(brand => ({
      name: brand.name,
      administration: brand.administration,
      installations: paidInstallations.get(brand.id) ?? 0
    }))
    .filter(brand => brand.installations > 0)
    .sort((a, b) => b.installations - a.installations || compareSpanish(a.name, b.name))
    .slice(0, TOP_BRANDS)

  return {
    brands: brands.length,
    licensing: managedBrands.filter(brand => brand.administration === 'LICENSING').length,
    external: managedBrands.filter(brand => brand.administration === 'EXTERNAL').length,
    free: brands.length - managedBrands.length,
    withoutSpecialist: brands.filter(isWithoutSpecialist).length,
    topPaidBrands
  }
}
