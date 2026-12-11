import { saveBrandLogo } from '../../../../services/brands/brandLogoService'
import { describeBrandLogoChange } from '../../../../services/auditLog/auditActions'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  const parts = await readMultipartFormData(event)
  const file = parts?.find(part => part.name === 'logo')
  if (!file) throw createError({ status: 400, message: 'Falta el archivo del logo.' })
  try {
    await saveBrandLogo(id, file.data)
    await recordAuditAction(event, 'BRANDS', await describeBrandLogoChange(id, false))
    setResponseStatus(event, 204)
  } catch (error) {
    throw toHttpError(error)
  }
})
