import type { SettingKey } from '../schemas/settingSchema'

export const SETTING_LABELS: Record<SettingKey, { name: string, usedIn: string }> = {
  complianceMinimum: { name: 'Compliance mínimo', usedIn: 'Dashboard' }
}
