import { createUserSchema } from '../../../../shared/schemas/userSchema'
import { createUser } from '../../../services/users/userService'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const input = await readValidatedBody(event, createUserSchema.parse)
  try {
    return await createUser(input)
  } catch (error) {
    throw toUserHttpError(error)
  }
})
