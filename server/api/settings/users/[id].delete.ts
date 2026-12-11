import { deleteUser } from '../../../services/users/userService'
import { describeUserDeletion } from '../../../services/auditLog/auditActions'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = getIdParam(event)
  try {
    const action = await describeUserDeletion(id)
    await deleteUser(id)
    await recordAuditAction(event, 'USERS', action)
    setResponseStatus(event, 204)
  } catch (error) {
    throw toHttpError(error)
  }
})
