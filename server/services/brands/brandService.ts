import { listAssignableBrands } from '../../repositories/brandRepository'
import { compareSpanish } from '../compareSpanish'

export async function getAssignableBrands() {
  const brands = await listAssignableBrands()
  return brands.sort((a, b) => compareSpanish(a.name, b.name))
}
