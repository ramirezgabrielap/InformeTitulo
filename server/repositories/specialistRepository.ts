import type { Prisma } from '../generated/prisma/client'
import { getPrisma } from '../utils/database'
import { NON_FREE_BRAND } from './brandRepository'

const SPECIALIST_FIELDS = {
  id: true,
  name: true,
  lastName: true,
  email: true,
  brands: { where: NON_FREE_BRAND, select: { id: true, name: true }, orderBy: { name: 'asc' } }
} satisfies Prisma.SpecialistSelect

interface SpecialistData {
  name: string
  lastName: string
  email: string
}

export async function listSpecialists() {
  const prisma = await getPrisma()
  return prisma.specialist.findMany({ select: SPECIALIST_FIELDS })
}

export async function findSpecialistById(id: number) {
  const prisma = await getPrisma()
  return prisma.specialist.findUnique({ where: { id }, select: SPECIALIST_FIELDS })
}

export async function findSpecialistByEmail(email: string) {
  const prisma = await getPrisma()
  return prisma.specialist.findUnique({ where: { email }, select: { id: true } })
}

export async function insertSpecialist(data: SpecialistData, brandIds: number[]) {
  const prisma = await getPrisma()
  return prisma.specialist.create({
    data: { ...data, brands: { connect: brandIds.map(id => ({ id })) } },
    select: SPECIALIST_FIELDS
  })
}

export async function updateSpecialistById(id: number, data: SpecialistData, brandIds: number[]) {
  const prisma = await getPrisma()
  return prisma.specialist.update({
    where: { id },
    data: { ...data, brands: { set: brandIds.map(brandId => ({ id: brandId })) } },
    select: SPECIALIST_FIELDS
  })
}

export async function deleteSpecialistById(id: number) {
  const prisma = await getPrisma()
  await prisma.specialist.delete({ where: { id } })
}
