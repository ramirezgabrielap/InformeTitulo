import { updateUserSchema } from '../../../../shared/schemas/userSchema'
import { updateUser } from '../../../services/users/userService'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = getIdParam(event)
  const input = await readValidatedBody(event, updateUserSchema.parse)
  try {
    return await updateUser(id, input)
  } catch (error) {
    throw toUserHttpError(error)
  }
})
