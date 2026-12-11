import type { H3Event } from 'h3'
import type { AuditSection } from '../../shared/schemas/auditLogSchema'
import { recordAction } from '../services/auditLog/auditLogService'

export async function recordAuditAction(event: H3Event, section: AuditSection, action: string) {
  const { user } = await requireUserSession(event)
  await recordAction(user.name, section, action)
}
