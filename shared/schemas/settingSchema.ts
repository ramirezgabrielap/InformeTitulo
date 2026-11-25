import { z } from 'zod'

export const SETTING_KEYS = ['complianceMinimum'] as const

export const settingKeySchema = z.enum(SETTING_KEYS)

const PERCENT_MESSAGE = 'Debe ser un número entero entre 0 y 100.'

export const settingValueSchema = z.object({
  value: z.number(PERCENT_MESSAGE).int(PERCENT_MESSAGE).min(0, PERCENT_MESSAGE).max(100, PERCENT_MESSAGE)
})

export type SettingKey = z.infer<typeof settingKeySchema>
export type SettingValueInput = z.infer<typeof settingValueSchema>
