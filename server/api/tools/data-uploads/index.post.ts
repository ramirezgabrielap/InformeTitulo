import { createUpload } from '../../../services/dataUploads/dataUploadService'

export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)
  const { fileName, content } = await readUploadFile(event)
  try {
    const upload = await createUpload(fileName, content, user.id)
    setResponseStatus(event, 201)
    return upload
  } catch (error) {
    throw toHttpError(error)
  }
})
