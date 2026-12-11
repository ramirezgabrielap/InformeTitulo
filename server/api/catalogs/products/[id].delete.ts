import { deleteProduct } from '../../../services/products/productService'
import { describeProductDeletion } from '../../../services/auditLog/auditActions'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  try {
    const action = await describeProductDeletion(id)
    await deleteProduct(id)
    await recordAuditAction(event, 'PRODUCTS', action)
    setResponseStatus(event, 204)
  } catch (error) {
    throw toHttpError(error)
  }
})
