import { committeeQuerySchema } from '../../../../shared/schemas/committeeSchema'
import { getCommitteeReport } from '../../../services/reports/committeeReportService'

export default defineEventHandler(async (event) => {
  const { month } = await getValidatedQuery(event, committeeQuerySchema.parse)
  try {
    return await getCommitteeReport(month)
  } catch (error) {
    throw toHttpError(error)
  }
})
