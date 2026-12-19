import { snapshotQuerySchema } from '../../../../../shared/schemas/dataUploadSchema'
import { getUploadSnapshot } from '../../../../services/dataUploads/dataUploadService'

export default defineEventHandler(async (event) => {
  const id = getIdParam(event)
  const query = parseInput(snapshotQuerySchema, getQuery(event))
  try {
    return await getUploadSnapshot(id, query)
  } catch (error) {
    throw toHttpError(error)
  }
})
