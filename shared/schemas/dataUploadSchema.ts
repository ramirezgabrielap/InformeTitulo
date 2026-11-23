import { z } from 'zod'
import { PAGE_SIZES } from './productSchema'

export const DATA_UPLOAD_STATUSES = ['SUCCEEDED', 'FAILED', 'DELETED'] as const

export const dataUploadListQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().pipe(z.union(PAGE_SIZES.map(size => z.literal(size)))).default(25),
  status: z.enum(DATA_UPLOAD_STATUSES).optional(),
  month: z.string().regex(/^\d{4}-\d{2}$/).optional()
})

export const snapshotQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  search: z.string().trim().default('')
})

export type DataUploadListQuery = z.infer<typeof dataUploadListQuerySchema>
export type SnapshotQuery = z.infer<typeof snapshotQuerySchema>
