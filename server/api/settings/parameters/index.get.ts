import { getSettings } from '../../../services/settings/settingService'

export default defineEventHandler(() => getSettings())
