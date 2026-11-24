import { findLatestSucceededUpload } from '../../repositories/dataUploadRepository'
import { countBrandsWithoutSpecialist } from '../brands/brandService'
import { countPendingProducts } from '../products/productService'
import { countSpecialistsWithoutBrands } from '../specialists/specialistService'

export async function getDashboardAlerts() {
  const [brandsWithoutSpecialist, specialistsWithoutBrands, pendingProducts] = await Promise.all([
    countBrandsWithoutSpecialist(),
    countSpecialistsWithoutBrands(),
    countPendingProducts()
  ])
  return { brandsWithoutSpecialist, specialistsWithoutBrands, pendingProducts }
}

export async function getLatestDataDate() {
  const upload = await findLatestSucceededUpload()
  return { dataDate: upload?.dataDate ?? null }
}
