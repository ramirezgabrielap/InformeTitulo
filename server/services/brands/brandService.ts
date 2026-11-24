import type { BrandInput } from '../../../shared/schemas/brandSchema'
import {
  deleteBrandById, findBrandById, insertBrand, listAssignableBrands, listBrandNames, listBrands, updateBrandById
} from '../../repositories/brandRepository'
import { findSpecialistById } from '../../repositories/specialistRepository'
import { deleteLogoFile } from '../../utils/logoStorage'
import { compareSpanish } from '../compareSpanish'
import { ServiceError } from '../serviceError'

export async function getBrands() {
  const brands = await listBrands()
  return brands.sort((a, b) => compareSpanish(a.name, b.name))
}

export async function getBrandIndicators() {
  const brands = await listBrands()
  const managedBrands = brands.filter(brand => !brand.isFree)
  return {
    brands: brands.length,
    freeBrands: brands.length - managedBrands.length,
    licensing: managedBrands.filter(brand => brand.administration === 'LICENSING').length,
    external: managedBrands.filter(brand => brand.administration === 'EXTERNAL').length,
    specialistsInCharge: new Set(managedBrands.flatMap(brand => brand.specialist?.id ?? [])).size
  }
}

export function isWithoutSpecialist(brand: { isFree: boolean, specialist: unknown }) {
  return !brand.isFree && !brand.specialist
}

export async function countBrandsWithoutSpecialist() {
  const brands = await listBrands()
  return brands.filter(isWithoutSpecialist).length
}

export async function getAssignableBrands() {
  const brands = await listAssignableBrands()
  return brands.sort((a, b) => compareSpanish(a.name, b.name))
}

export async function createBrand(input: BrandInput) {
  await ensureNameIsFree(input.name)
  await ensureSpecialistRule(input, false)
  return insertBrand(input)
}

export async function updateBrand(id: number, input: BrandInput) {
  const brand = await getExistingBrand(id)
  await ensureNameIsFree(input.name, id)
  await ensureSpecialistRule(input, brand.isFree)
  return updateBrandById(id, { ...input, specialistId: brand.isFree ? null : input.specialistId })
}

export async function deleteBrand(id: number) {
  const brand = await getExistingBrand(id)
  if (brand.productCount > 0) {
    throw new ServiceError('hasProducts', 'La marca tiene productos. Elimínalos o muévelos a otra marca antes de eliminarla.')
  }
  await deleteBrandById(id)
  if (brand.logo) await deleteLogoFile(brand.logo)
}

async function getExistingBrand(id: number) {
  const brand = await findBrandById(id)
  if (!brand) throw new ServiceError('notFound', 'La marca no existe.')
  return brand
}

async function ensureNameIsFree(name: string, ownerId?: number) {
  const brands = await listBrandNames()
  if (brands.some(brand => brand.id !== ownerId && compareSpanish(brand.name, name) === 0)) {
    throw new ServiceError('nameInUse', 'Ya existe una marca con ese nombre.')
  }
}

async function ensureSpecialistRule({ administration, specialistId }: BrandInput, isFree: boolean) {
  if (isFree) return
  if (specialistId === null) {
    if (administration === 'LICENSING') {
      throw new ServiceError('specialistRequired', 'Las marcas de Administra Licen necesitan un especialista.')
    }
    return
  }
  if (!await findSpecialistById(specialistId)) {
    throw new ServiceError('specialistNotFound', 'El especialista elegido no existe.')
  }
}
