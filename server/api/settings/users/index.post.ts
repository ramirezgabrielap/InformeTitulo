import { createUserSchema } from '../../../../shared/schemas/userSchema'
import { createUser } from '../../../services/users/userService'
import { describeUserCreation } from '../../../services/auditLog/auditActions'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const input = await readValidatedBody(event, createUserSchema.parse)
  try {
    const user = await createUser(input)
    await recordAuditAction(event, 'USERS', describeUserCreation(input))
    return user
  } catch (error) {
    throw toHttpError(error)
  }
})
