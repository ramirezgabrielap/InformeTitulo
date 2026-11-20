import { brandSchema } from '../../../../shared/schemas/brandSchema'
import { updateBrand } from '../../../services/brands/brandService'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  const input = await readValidatedBody(event, brandSchema.parse)
  try {
    return await updateBrand(id, input)
  } catch (error) {
    throw toHttpError(error)
  }
})
