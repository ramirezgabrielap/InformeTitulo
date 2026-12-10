import { z } from 'zod'

export const REPORT_PAGES = {
  products: 'Productos',
  brands: 'Marcas',
  specialists: 'Especialistas',
  management: 'Gestión',
  committee: 'Comité'
} as const

export const reportPdfQuerySchema = z.object({
  report: z.enum(Object.keys(REPORT_PAGES) as [keyof typeof REPORT_PAGES, ...(keyof typeof REPORT_PAGES)[]]),
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).optional()
})

export type ReportPdfQuery = z.infer<typeof reportPdfQuerySchema>
