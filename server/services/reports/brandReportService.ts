import { listBrands } from '../../repositories/brandRepository'
import { sumInstallationsByBrand } from '../../repositories/productRepository'
import { compareSpanish } from '../compareSpanish'

const TOP_BRANDS = 10

export async function getBrandReport() {
  const [brands, paidInstallations] = await Promise.all([
    listBrands(),
    sumInstallationsByBrand({ paymentType: 'PAID' })
  ])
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
    withoutSpecialist: managedBrands.filter(brand => !brand.specialist).length,
    topPaidBrands
  }
}
