import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Administration, PaymentType, PrismaClient } from '../server/generated/prisma/client'
import type { ServiceError } from '../server/services/serviceError'
import {
  createBrand, deleteBrand, getBrandIndicators, getBrands, updateBrand
} from '../server/services/brands/brandService'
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

function expectServiceError(promise: Promise<unknown>, reason: ServiceError['reason']) {
  return expect(promise).rejects.toMatchObject({ reason })
}

async function createBrandRecord(
  name: string,
  paymentTypes: (PaymentType | null)[] = [],
  administration: Administration = 'EXTERNAL',
  specialistId?: number
) {
  const brand = await prisma.brand.create({ data: { name, administration, specialistId } })
  for (const [index, paymentType] of paymentTypes.entries()) {
    await prisma.product.create({ data: { name: `${name} producto ${index + 1}`, paymentType, brandId: brand.id } })
  }
  return brand.id
}

async function createSpecialistId(email = 'ana@example.com') {
  const specialist = await prisma.specialist.create({ data: { name: 'Ana', lastName: 'Rojas', email } })
  return specialist.id
}

describe('getBrands', () => {
  it('CP-46: con marcas de distintos productos, las ordena en español y calcula productos y si es gratuita', async () => {
    const specialistId = await createSpecialistId()
    await createBrandRecord('Zeta', ['FREE', 'FREE'])
    await createBrandRecord('Ápice', ['FREE', 'FREEMIUM'], 'LICENSING', specialistId)
    await createBrandRecord('Beta')

    const brands = await getBrands()

    expect(brands.map(brand => [brand.name, brand.productCount, brand.isFree])).toEqual([
      ['Ápice', 2, false],
      ['Beta', 0, false],
      ['Zeta', 2, true]
    ])
    expect(brands[0]!.specialist).toEqual({ id: specialistId, name: 'Ana', lastName: 'Rojas' })
  })
})

describe('getBrandIndicators', () => {
  it('CP-47: cuenta gratuitas aparte y no las suma a Licen ni a Externa', async () => {
    const specialistId = await createSpecialistId()
    await createBrandRecord('Gratis', ['FREE'], 'LICENSING')
    await createBrandRecord('Licen 1', ['PAID'], 'LICENSING', specialistId)
    await createBrandRecord('Licen 2', [null], 'LICENSING', specialistId)
    await createBrandRecord('Externa', ['PAID'])

    expect(await getBrandIndicators()).toEqual({
      brands: 4, freeBrands: 1, licensing: 2, external: 1, specialistsInCharge: 1
    })
  })
})

describe('createBrand', () => {
  it('CP-48: Administra Licen con especialista, la crea', async () => {
    const specialistId = await createSpecialistId()

    const { id } = await createBrand({ name: 'Nubetec', administration: 'LICENSING', specialistId })

    const brand = await prisma.brand.findUniqueOrThrow({ where: { id } })
    expect(brand).toMatchObject({ name: 'Nubetec', administration: 'LICENSING', specialistId })
  })

  it('CP-49: Marca Externa sin especialista, la crea', async () => {
    await expect(createBrand({ name: 'Nubetec', administration: 'EXTERNAL', specialistId: null }))
      .resolves.toMatchObject({ id: expect.any(Number) })
  })

  it('CP-50: Administra Licen sin especialista, la rechaza', async () => {
    await expectServiceError(
      createBrand({ name: 'Nubetec', administration: 'LICENSING', specialistId: null }), 'specialistRequired')
  })

  it('CP-51: nombre repetido con otras mayúsculas o acentos, la rechaza', async () => {
    await createBrandRecord('Nubetéc')

    await expectServiceError(
      createBrand({ name: 'NUBETEC', administration: 'EXTERNAL', specialistId: null }), 'nameInUse')
  })

  it('CP-52: especialista que no existe, la rechaza', async () => {
    await expectServiceError(
      createBrand({ name: 'Nubetec', administration: 'EXTERNAL', specialistId: 999 }), 'specialistNotFound')
  })
})

describe('updateBrand', () => {
  it('CP-53: con datos válidos y su mismo nombre, la actualiza', async () => {
    const specialistId = await createSpecialistId()
    const id = await createBrandRecord('Nubetec', ['PAID'])

    await updateBrand(id, { name: 'Nubetec', administration: 'LICENSING', specialistId })

    const brand = await prisma.brand.findUniqueOrThrow({ where: { id } })
    expect(brand).toMatchObject({ administration: 'LICENSING', specialistId })
  })

  it('CP-54: marca gratuita, la guarda sin especialista aunque se envíe uno', async () => {
    const specialistId = await createSpecialistId()
    const id = await createBrandRecord('Gratis', ['FREE'])

    await updateBrand(id, { name: 'Gratis', administration: 'LICENSING', specialistId })

    const brand = await prisma.brand.findUniqueOrThrow({ where: { id } })
    expect(brand.specialistId).toBeNull()
  })

  it('CP-55: marca que no existe, la rechaza', async () => {
    await expectServiceError(
      updateBrand(999, { name: 'Nubetec', administration: 'EXTERNAL', specialistId: null }), 'notFound')
  })
})

describe('deleteBrand', () => {
  it('CP-56: marca sin productos, la elimina', async () => {
    const id = await createBrandRecord('Nubetec')

    await deleteBrand(id)

    expect(await prisma.brand.count()).toBe(0)
  })

  it('CP-57: marca con productos, no la elimina', async () => {
    const id = await createBrandRecord('Nubetec', ['PAID'])

    await expectServiceError(deleteBrand(id), 'hasProducts')
    expect(await prisma.brand.count()).toBe(1)
  })

  it('CP-58: marca que no existe, la rechaza', async () => {
    await expectServiceError(deleteBrand(999), 'notFound')
  })
})
