import { productSchema } from '../../../../shared/schemas/productSchema'
import { createProduct } from '../../../services/products/productService'

export default defineEventHandler(async (event) => {
  const input = await readValidatedBody(event, productSchema.parse)
  try {
    return await createProduct(input)
  } catch (error) {
    throw toHttpError(error)
  }
})
