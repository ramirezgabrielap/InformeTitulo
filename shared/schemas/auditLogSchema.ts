import { z } from 'zod'
import { PAGE_SIZES } from './productSchema'

export const AUDIT_SECTIONS = ['DATA_UPLOAD', 'PRODUCTS', 'BRANDS', 'SPECIALISTS', 'USERS', 'PARAMETERS', 'EXPORTS'] as const

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()

export const auditLogQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().pipe(z.union(PAGE_SIZES.map(size => z.literal(size)))).default(25),
  from: dateSchema,
  to: dateSchema,
  section: z.enum(AUDIT_SECTIONS).optional()
})

export type AuditSection = typeof AUDIT_SECTIONS[number]
export type AuditLogQuery = z.infer<typeof auditLogQuerySchema>
