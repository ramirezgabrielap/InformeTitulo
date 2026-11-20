import { productSchema } from '../../../../shared/schemas/productSchema'
import { updateProduct } from '../../../services/products/productService'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  const input = await readValidatedBody(event, productSchema.parse)
  try {
    return await updateProduct(id, input)
  } catch (error) {
    throw toHttpError(error)
  }
})
