import { deleteSpecialist } from '../../../services/specialists/specialistService'
import { describeSpecialistDeletion } from '../../../services/auditLog/auditActions'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  try {
    const action = await describeSpecialistDeletion(id)
    await deleteSpecialist(id)
    await recordAuditAction(event, 'SPECIALISTS', action)
    setResponseStatus(event, 204)
  } catch (error) {
    throw toHttpError(error)
  }
})
