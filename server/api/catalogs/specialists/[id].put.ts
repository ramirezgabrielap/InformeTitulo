import { specialistSchema } from '../../../../shared/schemas/specialistSchema'
import { updateSpecialist } from '../../../services/specialists/specialistService'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  const input = await readValidatedBody(event, specialistSchema.parse)
  try {
    return await updateSpecialist(id, input)
  } catch (error) {
    throw toHttpError(error)
  }
})
