import { specialistSchema } from '../../../../shared/schemas/specialistSchema'
import { createSpecialist } from '../../../services/specialists/specialistService'

export default defineEventHandler(async (event) => {
  const input = await readValidatedBody(event, specialistSchema.parse)
  try {
    return await createSpecialist(input)
  } catch (error) {
    throw toHttpError(error)
  }
})
