import { dataUploadListQuerySchema } from '../../../../shared/schemas/dataUploadSchema'
import { getUploads } from '../../../services/dataUploads/dataUploadService'

export default defineEventHandler(async (event) => {
  const query = await getValidatedQuery(event, dataUploadListQuerySchema.parse)
  return getUploads(query)
})
