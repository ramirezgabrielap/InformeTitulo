import { settingKeySchema, settingValueSchema } from '../../../../shared/schemas/settingSchema'
import { updateSetting } from '../../../services/settings/settingService'
import { describeSettingUpdate } from '../../../services/auditLog/auditActions'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const key = settingKeySchema.safeParse(getRouterParam(event, 'key'))
  if (!key.success) throw createError({ status: 404, message: 'El parámetro no existe.' })
  const { value } = await readValidatedBody(event, settingValueSchema.parse)
  try {
    const action = await describeSettingUpdate(key.data, value)
    const setting = await updateSetting(key.data, value)
    await recordAuditAction(event, 'PARAMETERS', action)
    return setting
  } catch (error) {
    throw toHttpError(error)
  }
})
