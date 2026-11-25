import { getUnauthorizedChanges } from '../../services/dashboard/dashboardService'

export default defineEventHandler(() => getUnauthorizedChanges())
