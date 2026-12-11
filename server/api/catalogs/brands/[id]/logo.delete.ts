import { removeBrandLogo } from '../../../../services/brands/brandLogoService'
import { describeBrandLogoChange } from '../../../../services/auditLog/auditActions'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  try {
    await removeBrandLogo(id)
    await recordAuditAction(event, 'BRANDS', await describeBrandLogoChange(id, true))
    setResponseStatus(event, 204)
  } catch (error) {
    throw toHttpError(error)
  }
})
