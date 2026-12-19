import { productListQuerySchema } from '../../../../shared/schemas/productSchema'
import { getProducts } from '../../../services/products/productService'

export default defineEventHandler(async (event) => {
  const query = parseInput(productListQuerySchema, getQuery(event))
  return getProducts(query)
})
