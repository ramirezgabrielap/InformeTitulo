import { removeBrandLogo } from '../../../../services/brands/brandLogoService'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  try {
    await removeBrandLogo(id)
    setResponseStatus(event, 204)
  } catch (error) {
    throw toHttpError(error)
  }
})
