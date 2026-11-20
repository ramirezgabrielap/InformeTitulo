import { getBrandLogo } from '../../../../services/brands/brandLogoService'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  try {
    const { bytes, contentType } = await getBrandLogo(id)
    setResponseHeaders(event, { 'Content-Type': contentType, 'Cache-Control': 'no-store' })
    return bytes
  } catch (error) {
    throw toHttpError(error)
  }
})
