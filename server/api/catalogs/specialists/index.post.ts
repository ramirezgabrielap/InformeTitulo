import { specialistSchema } from '../../../../shared/schemas/specialistSchema'
import { createSpecialist } from '../../../services/specialists/specialistService'
import { describeSpecialistCreation } from '../../../services/auditLog/auditActions'

export default defineEventHandler(async (event) => {
  const input = parseInput(specialistSchema, await readBody(event))
  try {
    const action = await describeSpecialistCreation(input)
    const specialist = await createSpecialist(input)
    await recordAuditAction(event, 'SPECIALISTS', action)
    return specialist
  } catch (error) {
    throw toHttpError(error)
  }
})
