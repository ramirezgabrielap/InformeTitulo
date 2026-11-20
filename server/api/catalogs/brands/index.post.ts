import { brandSchema } from '../../../../shared/schemas/brandSchema'
import { createBrand } from '../../../services/brands/brandService'

export default defineEventHandler(async (event) => {
  const input = await readValidatedBody(event, brandSchema.parse)
  try {
    return await createBrand(input)
  } catch (error) {
    throw toHttpError(error)
  }
})
