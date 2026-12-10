import { reportPdfQuerySchema } from '../../../shared/schemas/reportPdfSchema'
import { renderReportPdf } from '../../services/reports/reportPdfService'

export default defineEventHandler(async (event) => {
  const query = await getValidatedQuery(event, reportPdfQuerySchema.parse)
  const pdf = await renderReportPdf(getRequestURL(event).origin, getRequestHeader(event, 'cookie') ?? '', query)
  setResponseHeaders(event, {
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="reporte-${query.report}.pdf"`
  })
  return Buffer.from(pdf)
})
