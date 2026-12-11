import type { Prisma } from '../generated/prisma/client'
import type { AuditSection } from '../../shared/schemas/auditLogSchema'
import { getPrisma } from '../utils/database'

export async function insertAuditLog(userName: string, section: AuditSection, action: string) {
  const prisma = await getPrisma()
  await prisma.auditLog.create({ data: { userName, section, action } })
}

export async function listAuditLogPage(where: Prisma.AuditLogWhereInput, skip: number, take: number) {
  const prisma = await getPrisma()
  const [rows, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      select: { id: true, createdAt: true, userName: true, section: true, action: true },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip,
      take
    }),
    prisma.auditLog.count({ where })
  ])
  return { rows, total }
}
