import { getPrisma } from '../utils/database'

export async function listSettings() {
  const prisma = await getPrisma()
  return prisma.setting.findMany({ select: { key: true, value: true } })
}

export async function findSettingValue(key: string) {
  const prisma = await getPrisma()
  const setting = await prisma.setting.findUnique({ where: { key }, select: { value: true } })
  return setting?.value ?? null
}

export async function updateSettingValue(key: string, value: number) {
  const prisma = await getPrisma()
  return prisma.setting.update({ where: { key }, data: { value }, select: { key: true, value: true } })
}
