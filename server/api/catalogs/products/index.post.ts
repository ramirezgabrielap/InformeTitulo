import { productSchema } from '../../../../shared/schemas/productSchema'
import { createProduct } from '../../../services/products/productService'
import { describeProductCreation } from '../../../services/auditLog/auditActions'

export default defineEventHandler(async (event) => {
  const input = parseInput(productSchema, await readBody(event))
  try {
    const action = await describeProductCreation(input)
    const product = await createProduct(input)
    await recordAuditAction(event, 'PRODUCTS', action)
    return product
  } catch (error) {
    throw toHttpError(error)
  }
})
