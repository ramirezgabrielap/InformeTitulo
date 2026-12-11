import { specialistSchema } from '../../../../shared/schemas/specialistSchema'
import { updateSpecialist } from '../../../services/specialists/specialistService'
import { describeSpecialistUpdate } from '../../../services/auditLog/auditActions'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  const input = await readValidatedBody(event, specialistSchema.parse)
  try {
    const action = await describeSpecialistUpdate(id, input)
    const specialist = await updateSpecialist(id, input)
    await recordAuditAction(event, 'SPECIALISTS', action)
    return specialist
  } catch (error) {
    throw toHttpError(error)
  }
})
