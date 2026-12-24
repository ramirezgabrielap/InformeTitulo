import { listBrands, listPaidBrandIds } from '../../repositories/brandRepository'
import { findLatestSucceededUpload } from '../../repositories/dataUploadRepository'
import { sumInstallationsByBrand } from '../../repositories/uploadedInstallationRepository'
import { isWithoutSpecialist } from '../brands/brandService'
import { compareSpanish } from '../compareSpanish'

const TOP_BRANDS = 10

export async function getBrandReport() {
  const latest = await findLatestSucceededUpload()
  const dataUploadId = latest?.id ?? null
  const [allBrands, paidBrandIds, paidInstallations] = await Promise.all([
    listBrands(),
    listPaidBrandIds(),
    sumInstallationsByBrand(dataUploadId, { paymentType: 'PAID' })
  ])
  const brands = allBrands.filter(brand => brand.isFree || brand.administration !== null)
  const managedBrands = brands.filter(brand => !brand.isFree)
  const brandsWithoutSpecialist = brands.filter(isWithoutSpecialist)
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
    latestDate: latest?.dataDate ?? null,
    brands: brands.length,
    licensing: managedBrands.filter(brand => brand.administration === 'LICENSING').length,
    external: managedBrands.filter(brand => brand.administration === 'EXTERNAL').length,
    free: brands.length - managedBrands.length,
    withoutSpecialist: brandsWithoutSpecialist.length,
    paidWithoutSpecialist: brandsWithoutSpecialist.filter(brand => paidBrandIds.includes(brand.id)).length,
    topPaidBrands
  }
}
