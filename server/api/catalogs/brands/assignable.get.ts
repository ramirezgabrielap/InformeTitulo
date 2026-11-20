import { getAssignableBrands } from '../../../services/brands/brandService'

export default defineEventHandler(() => getAssignableBrands())
