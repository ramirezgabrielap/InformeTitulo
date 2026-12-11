import { brandSchema } from '../../../../shared/schemas/brandSchema'
import { createBrand } from '../../../services/brands/brandService'
import { describeBrandCreation } from '../../../services/auditLog/auditActions'

export default defineEventHandler(async (event) => {
  const input = await readValidatedBody(event, brandSchema.parse)
  try {
    const action = await describeBrandCreation(input)
    const brand = await createBrand(input)
    await recordAuditAction(event, 'BRANDS', action)
    return brand
  } catch (error) {
    throw toHttpError(error)
  }
})
