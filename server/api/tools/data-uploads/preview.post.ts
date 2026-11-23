import { previewUpload } from '../../../services/dataUploads/dataUploadService'

export default defineEventHandler(async (event) => {
  const { fileName, content } = await readUploadFile(event)
  try {
    return await previewUpload(fileName, content)
  } catch (error) {
    throw toHttpError(error)
  }
})
