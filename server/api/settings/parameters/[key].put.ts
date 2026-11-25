import { settingKeySchema, settingValueSchema } from '../../../../shared/schemas/settingSchema'
import { updateSetting } from '../../../services/settings/settingService'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const key = settingKeySchema.safeParse(getRouterParam(event, 'key'))
  if (!key.success) throw createError({ status: 404, message: 'El parámetro no existe.' })
  const { value } = await readValidatedBody(event, settingValueSchema.parse)
  try {
    return await updateSetting(key.data, value)
  } catch (error) {
    throw toHttpError(error)
  }
})
