import { auditLogQuerySchema } from '../../../shared/schemas/auditLogSchema'
import { getAuditLog } from '../../services/auditLog/auditLogService'

export default defineEventHandler(async (event) => {
  const query = parseInput(auditLogQuerySchema, getQuery(event))
  return getAuditLog(query)
})
