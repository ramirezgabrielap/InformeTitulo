import { productListQuerySchema } from '../../../../shared/schemas/productSchema'
import { getProducts } from '../../../services/products/productService'

export default defineEventHandler(async (event) => {
  const query = await getValidatedQuery(event, productListQuerySchema.parse)
  return getProducts(query)
})
