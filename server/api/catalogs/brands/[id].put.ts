import { brandSchema } from '../../../../shared/schemas/brandSchema'
import { updateBrand } from '../../../services/brands/brandService'
import { describeBrandUpdate } from '../../../services/auditLog/auditActions'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  const input = parseInput(brandSchema, await readBody(event))
  try {
    const action = await describeBrandUpdate(id, input)
    const brand = await updateBrand(id, input)
    await recordAuditAction(event, 'BRANDS', action)
    return brand
  } catch (error) {
    throw toHttpError(error)
  }
})
