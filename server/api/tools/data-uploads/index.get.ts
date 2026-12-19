import { dataUploadListQuerySchema } from '../../../../shared/schemas/dataUploadSchema'
import { getUploads } from '../../../services/dataUploads/dataUploadService'

export default defineEventHandler(async (event) => {
  const query = parseInput(dataUploadListQuerySchema, getQuery(event))
  return getUploads(query)
})
