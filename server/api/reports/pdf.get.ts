import { reportPdfQuerySchema } from '../../../shared/schemas/reportPdfSchema'
import { renderReportPdf } from '../../services/reports/reportPdfService'
import { describePdfExport } from '../../services/auditLog/auditActions'

export default defineEventHandler(async (event) => {
  const query = await getValidatedQuery(event, reportPdfQuerySchema.parse)
  const pdf = await renderReportPdf(getRequestURL(event).origin, getRequestHeader(event, 'cookie') ?? '', query)
  await recordAuditAction(event, 'EXPORTS', describePdfExport(query))
  setResponseHeaders(event, {
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="reporte-${query.report}.pdf"`
  })
  return Buffer.from(pdf)
})
