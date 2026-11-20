import { deleteSpecialist } from '../../../services/specialists/specialistService'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  try {
    await deleteSpecialist(id)
    setResponseStatus(event, 204)
  } catch (error) {
    throw toHttpError(error)
  }
})
