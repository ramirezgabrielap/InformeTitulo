import { productSchema } from '../../../../shared/schemas/productSchema'
import { updateProduct } from '../../../services/products/productService'
import { describeProductUpdate } from '../../../services/auditLog/auditActions'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  const input = parseInput(productSchema, await readBody(event))
  try {
    const action = await describeProductUpdate(id, input)
    const product = await updateProduct(id, input)
    await recordAuditAction(event, 'PRODUCTS', action)
    return product
  } catch (error) {
    throw toHttpError(error)
  }
})
