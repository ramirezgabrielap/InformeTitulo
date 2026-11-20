import { getBrands } from '../../../services/brands/brandService'

export default defineEventHandler(() => getBrands())
