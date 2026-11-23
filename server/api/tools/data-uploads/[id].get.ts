import { getUploadDetail } from '../../../services/dataUploads/dataUploadService'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  try {
    return await getUploadDetail(id)
  } catch (error) {
    throw toHttpError(error)
  }
})
