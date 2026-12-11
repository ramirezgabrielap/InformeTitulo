import { productSchema } from '../../../../shared/schemas/productSchema'
import { createProduct } from '../../../services/products/productService'
import { describeProductCreation } from '../../../services/auditLog/auditActions'

export default defineEventHandler(async (event) => {
  const input = await readValidatedBody(event, productSchema.parse)
  try {
    const action = await describeProductCreation(input)
    const product = await createProduct(input)
    await recordAuditAction(event, 'PRODUCTS', action)
    return product
  } catch (error) {
    throw toHttpError(error)
  }
})
