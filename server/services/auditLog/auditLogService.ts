import type { Prisma } from '../../generated/prisma/client'
import type { AuditLogQuery, AuditSection } from '../../../shared/schemas/auditLogSchema'
import { insertAuditLog, listAuditLogPage } from '../../repositories/auditLogRepository'

export function recordAction(userName: string, section: AuditSection, action: string) {
  return insertAuditLog(userName, section, action)
}

export function getAuditLog({ page, pageSize, from, to, section }: AuditLogQuery) {
  const where: Prisma.AuditLogWhereInput = {}
  if (section) where.section = section
  if (from || to) {
    where.createdAt = {
      ...(from && { gte: startOfLocalDay(from) }),
      ...(to && { lt: startOfLocalDay(to, 1) })
    }
  }
  return listAuditLogPage(where, (page - 1) * pageSize, pageSize)
}

function startOfLocalDay(date: string, offsetDays = 0) {
  const [year, month, day] = date.split('-').map(Number) as [number, number, number]
  return new Date(year, month - 1, day + offsetDays)
}
