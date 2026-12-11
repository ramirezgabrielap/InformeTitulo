import { auditLogQuerySchema } from '../../../shared/schemas/auditLogSchema'
import { getAuditLog } from '../../services/auditLog/auditLogService'

export default defineEventHandler(async (event) => {
  const query = await getValidatedQuery(event, auditLogQuerySchema.parse)
  return getAuditLog(query)
})
