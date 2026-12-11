import { createUpload } from '../../../services/dataUploads/dataUploadService'
import { describeUpload } from '../../../services/auditLog/auditActions'

export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)
  const { fileName, content } = await readUploadFile(event)
  try {
    const upload = await createUpload(fileName, content, user.id)
    await recordAuditAction(event, 'DATA_UPLOAD', await describeUpload(upload.id))
    setResponseStatus(event, 201)
    return upload
  } catch (error) {
    throw toHttpError(error)
  }
})
