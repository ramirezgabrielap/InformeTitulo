import { SETTING_KEYS } from '../../../shared/schemas/settingSchema'
import type { SettingKey } from '../../../shared/schemas/settingSchema'
import { findSettingValue, listSettings, updateSettingValue } from '../../repositories/settingRepository'
import { ServiceError } from '../serviceError'

export async function getSettings() {
  const settings = await listSettings()
  return SETTING_KEYS.flatMap((key) => {
    const setting = settings.find(row => row.key === key)
    return setting ? [{ key, value: setting.value }] : []
  })
}

export async function getSettingValue(key: SettingKey) {
  const value = await findSettingValue(key)
  if (value === null) throw new ServiceError('notFound', 'El parámetro no existe.')
  return value
}

export async function updateSetting(key: SettingKey, value: number) {
  await getSettingValue(key)
  return updateSettingValue(key, value)
}
