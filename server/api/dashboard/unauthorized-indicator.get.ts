import { getUnauthorizedIndicator } from '../../services/dashboard/dashboardService'

export default defineEventHandler(async () => {
  try {
    return await getUnauthorizedIndicator()
  } catch (error) {
    throw toHttpError(error)
  }
})
