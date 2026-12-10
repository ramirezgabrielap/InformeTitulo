import { buildCommitteeMatrixWorkbook, getCommitteeMatrix } from '../../../services/reports/committeeMatrixService'

export default defineEventHandler(async (event) => {
  const matrix = await getCommitteeMatrix()
  if (!matrix) throw createError({ status: 404, message: 'Aún no hay cargas de datos.' })
  setResponseHeaders(event, {
    'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'Content-Disposition': 'attachment; filename="matriz-comite.xlsx"'
  })
  return buildCommitteeMatrixWorkbook(matrix)
})
