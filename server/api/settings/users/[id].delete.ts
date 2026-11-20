import { deleteUser } from '../../../services/users/userService'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = getIdParam(event)
  try {
    await deleteUser(id)
    setResponseStatus(event, 204)
  } catch (error) {
    throw toUserHttpError(error)
  }
})
