import { deleteProduct } from '../../../services/products/productService'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  try {
    await deleteProduct(id)
    setResponseStatus(event, 204)
  } catch (error) {
    throw toHttpError(error)
  }
})
