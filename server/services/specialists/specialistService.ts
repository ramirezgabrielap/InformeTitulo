import type { SpecialistInput } from '../../../shared/schemas/specialistSchema'
import { countAssignableBrands } from '../../repositories/brandRepository'
import {
  deleteSpecialistById, findSpecialistByEmail, findSpecialistById, insertSpecialist, listSpecialists, updateSpecialistById
} from '../../repositories/specialistRepository'
import { compareSpanish } from '../compareSpanish'
import { ServiceError } from '../serviceError'

export async function getSpecialists() {
  const specialists = await listSpecialists()
  const fullName = (specialist: { name: string, lastName: string }) => `${specialist.name} ${specialist.lastName}`
  return specialists.sort((a, b) => compareSpanish(fullName(a), fullName(b)))
}

export async function getSpecialistIndicators() {
  const specialists = await listSpecialists()
  const assignedBrands = specialists.reduce((total, specialist) => total + specialist.brands.length, 0)
  return {
    specialists: specialists.length,
    assignedBrands,
    assignableBrands: await countAssignableBrands(),
    brandsPerSpecialist: specialists.length ? assignedBrands / specialists.length : 0,
    withoutBrands: specialists.filter(hasNoBrands).length
  }
}

export async function countSpecialistsWithoutBrands() {
  const specialists = await listSpecialists()
  return specialists.filter(hasNoBrands).length
}

function hasNoBrands(specialist: { brands: unknown[] }) {
  return specialist.brands.length === 0
}

export async function createSpecialist({ brandIds, ...data }: SpecialistInput) {
  await ensureEmailIsFree(data.email)
  await ensureBrandsAreAssignable(brandIds)
  return insertSpecialist(data, brandIds)
}

export async function updateSpecialist(id: number, { brandIds, ...data }: SpecialistInput) {
  await ensureSpecialistExists(id)
  await ensureEmailIsFree(data.email, id)
  await ensureBrandsAreAssignable(brandIds)
  return updateSpecialistById(id, data, brandIds)
}

export async function deleteSpecialist(id: number) {
  await ensureSpecialistExists(id)
  await deleteSpecialistById(id)
}

async function ensureSpecialistExists(id: number) {
  if (!await findSpecialistById(id)) throw new ServiceError('notFound', 'El especialista no existe.')
}

async function ensureEmailIsFree(email: string, ownerId?: number) {
  const specialist = await findSpecialistByEmail(email)
  if (specialist && specialist.id !== ownerId) throw new ServiceError('emailInUse', 'Ya existe un especialista con ese correo.')
}

async function ensureBrandsAreAssignable(brandIds: number[]) {
  if (brandIds.length === 0) return
  if (await countAssignableBrands(brandIds) !== brandIds.length) {
    throw new ServiceError('brandNotAssignable', 'Solo se pueden asignar marcas existentes que no sean gratuitas.')
  }
}
