import { findBrandById, updateBrandLogo } from '../../repositories/brandRepository'
import { deleteLogoFile, readLogoFile, writeLogoFile } from '../../utils/logoStorage'
import { ServiceError } from '../serviceError'

export const MAX_LOGO_BYTES = 500 * 1024

const IMAGE_TYPES = [
  { extension: 'png', contentType: 'image/png', matches: (bytes: Uint8Array) => startsWith(bytes, [0x89, 0x50, 0x4E, 0x47]) },
  { extension: 'jpg', contentType: 'image/jpeg', matches: (bytes: Uint8Array) => startsWith(bytes, [0xFF, 0xD8, 0xFF]) },
  {
    extension: 'webp',
    contentType: 'image/webp',
    matches: (bytes: Uint8Array) => startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) && startsWith(bytes.subarray(8), [0x57, 0x45, 0x42, 0x50])
  }
]

export async function saveBrandLogo(id: number, bytes: Uint8Array) {
  const brand = await getExistingBrand(id)
  if (bytes.length > MAX_LOGO_BYTES) throw new ServiceError('invalidLogo', 'El logo pesa más de 500 KB.')
  const imageType = IMAGE_TYPES.find(type => type.matches(bytes))
  if (!imageType) throw new ServiceError('invalidLogo', 'El logo debe ser PNG, JPG o WebP.')

  const fileName = `${id}.${imageType.extension}`
  await writeLogoFile(fileName, bytes)
  if (brand.logo && brand.logo !== fileName) await deleteLogoFile(brand.logo)
  await updateBrandLogo(id, fileName)
}

export async function removeBrandLogo(id: number) {
  const brand = await getExistingBrand(id)
  if (!brand.logo) return
  await deleteLogoFile(brand.logo)
  await updateBrandLogo(id, null)
}

export async function getBrandLogo(id: number) {
  const brand = await getExistingBrand(id)
  if (!brand.logo) throw new ServiceError('notFound', 'La marca no tiene logo.')
  const bytes = await readLogoFile(brand.logo)
  const extension = brand.logo.split('.').pop()
  const contentType = IMAGE_TYPES.find(type => type.extension === extension)?.contentType ?? 'application/octet-stream'
  return { bytes, contentType }
}

async function getExistingBrand(id: number) {
  const brand = await findBrandById(id)
  if (!brand) throw new ServiceError('notFound', 'La marca no existe.')
  return brand
}

function startsWith(bytes: Uint8Array, signature: number[]) {
  return signature.every((byte, index) => bytes[index] === byte)
}
