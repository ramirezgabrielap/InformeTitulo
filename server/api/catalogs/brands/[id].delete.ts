import { deleteBrand } from '../../../services/brands/brandService'
import { describeBrandDeletion } from '../../../services/auditLog/auditActions'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  try {
    const action = await describeBrandDeletion(id)
    await deleteBrand(id)
    await recordAuditAction(event, 'BRANDS', action)
    setResponseStatus(event, 204)
  } catch (error) {
    throw toHttpError(error)
  }
})
