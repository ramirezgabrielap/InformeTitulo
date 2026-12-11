import { deleteUpload } from '../../../services/dataUploads/dataUploadService'
import { describeUpload } from '../../../services/auditLog/auditActions'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  try {
    await deleteUpload(id)
    await recordAuditAction(event, 'DATA_UPLOAD', await describeUpload(id))
    setResponseStatus(event, 204)
  } catch (error) {
    throw toHttpError(error)
  }
})
