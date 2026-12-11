import { updateUserSchema } from '../../../../shared/schemas/userSchema'
import { updateUser } from '../../../services/users/userService'
import { describeUserUpdate } from '../../../services/auditLog/auditActions'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = getIdParam(event)
  const input = await readValidatedBody(event, updateUserSchema.parse)
  try {
    const action = await describeUserUpdate(id, input)
    const user = await updateUser(id, input)
    await recordAuditAction(event, 'USERS', action)
    return user
  } catch (error) {
    throw toHttpError(error)
  }
})
