import { deleteUpload } from '../../../services/dataUploads/dataUploadService'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  try {
    await deleteUpload(id)
    setResponseStatus(event, 204)
  } catch (error) {
    throw toHttpError(error)
  }
})
