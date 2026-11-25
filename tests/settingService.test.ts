import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PrismaClient } from '../server/generated/prisma/client'
import { getSettings, getSettingValue, updateSetting } from '../server/services/settings/settingService'
import { settingValueSchema } from '../shared/schemas/settingSchema'
import { createTestDatabase } from './helpers/createTestDatabase'

let prisma: PrismaClient

vi.mock('../server/utils/database', async (importOriginal) => {
  const original = await importOriginal<typeof import('../server/utils/database')>()
  return { ...original, getPrisma: () => Promise.resolve(prisma) }
})

beforeEach(async () => {
  await prisma?.$disconnect()
  prisma = await createTestDatabase()
})

afterAll(async () => {
  await prisma.$disconnect()
})

describe('settingService', () => {
  it('CP-138: una base recién creada trae el compliance mínimo en 90', async () => {
    expect(await getSettings()).toEqual([{ key: 'complianceMinimum', value: 90 }])
    expect(await getSettingValue('complianceMinimum')).toBe(90)
  })

  it('CP-139: guardar un nuevo valor lo deja vigente', async () => {
    await updateSetting('complianceMinimum', 85)

    expect(await getSettingValue('complianceMinimum')).toBe(85)
  })

  it('CP-140: un parámetro que no está en la base da "no existe"', async () => {
    await prisma.setting.deleteMany()

    await expect(updateSetting('complianceMinimum', 80)).rejects.toMatchObject({ reason: 'notFound' })
  })
})

describe('settingValueSchema', () => {
  it('CP-141: acepta enteros de 0 a 100', () => {
    for (const value of [0, 90, 100]) expect(settingValueSchema.safeParse({ value }).success).toBe(true)
  })

  it('CP-142: rechaza decimales, valores fuera de rango y texto', () => {
    for (const value of [92.5, -1, 101, '90']) {
      const result = settingValueSchema.safeParse({ value })
      expect(result.success).toBe(false)
      expect(result.error?.issues[0]?.message).toBe('Debe ser un número entero entre 0 y 100.')
    }
  })
})
