import { deleteBrand } from '../../../services/brands/brandService'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  try {
    await deleteBrand(id)
    setResponseStatus(event, 204)
  } catch (error) {
    throw toHttpError(error)
  }
})
