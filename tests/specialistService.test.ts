import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PaymentType, PrismaClient } from '../server/generated/prisma/client'
import type { ServiceError } from '../server/services/serviceError'
import { getAssignableBrands } from '../server/services/brands/brandService'
import {
  createSpecialist, deleteSpecialist, getSpecialistIndicators, getSpecialists, updateSpecialist
} from '../server/services/specialists/specialistService'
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

async function createBrand(name: string, paymentTypes: (PaymentType | null)[] = [], specialistId?: number) {
  const brand = await prisma.brand.create({ data: { name, administration: 'LICENSING', specialistId } })
  for (const [index, paymentType] of paymentTypes.entries()) {
    await prisma.product.create({ data: { name: `${name} producto ${index + 1}`, paymentType, brandId: brand.id } })
  }
  return brand.id
}

function createSpecialistRecord(name: string, lastName: string, email: string) {
  return prisma.specialist.create({ data: { name, lastName, email } })
}

const ANA = { name: 'Ana', lastName: 'Rojas', email: 'ana.rojas@example.com', brandIds: [] }

describe('getSpecialists', () => {
  it('CP-27: con nombres con acentos, los ordena por nombre y apellido en español, con sus marcas', async () => {
    const zoe = await createSpecialistRecord('Zoe', 'Paz', 'zoe@example.com')
    await createSpecialistRecord('Álvaro', 'Soto', 'alvaro@example.com')
    await createSpecialistRecord('Ana', 'Rojas', 'ana@example.com')
    await createBrand('Nubetec', ['PAID'], zoe.id)

    const specialists = await getSpecialists()

    expect(specialists.map(specialist => specialist.name)).toEqual(['Álvaro', 'Ana', 'Zoe'])
    expect(specialists[2]!.brands).toEqual([{ id: expect.any(Number), name: 'Nubetec' }])
  })
})

describe('createSpecialist', () => {
  it('CP-28: con datos válidos y marcas no gratuitas, lo crea con esas marcas a cargo', async () => {
    const paidBrandId = await createBrand('Nubetec', ['PAID', 'FREE'])
    const newBrandId = await createBrand('Datamar')

    const specialist = await createSpecialist({ ...ANA, brandIds: [paidBrandId, newBrandId] })

    expect(specialist.brands.map(brand => brand.name)).toEqual(['Datamar', 'Nubetec'])
  })

  it('CP-29: con el correo de otro especialista, lanza emailInUse y no lo crea', async () => {
    await createSpecialistRecord('Otra', 'Persona', ANA.email)

    await expectServiceError(createSpecialist(ANA), 'emailInUse')
    expect(await prisma.specialist.count()).toBe(1)
  })

  it('CP-30: con una marca gratuita (todos sus productos Free), lanza brandNotAssignable', async () => {
    const freeBrandId = await createBrand('Librecod', ['FREE', 'FREE'])

    await expectServiceError(createSpecialist({ ...ANA, brandIds: [freeBrandId] }), 'brandNotAssignable')
    expect(await prisma.specialist.count()).toBe(0)
  })

  it('CP-31: con una marca que no existe, lanza brandNotAssignable', async () => {
    await expectServiceError(createSpecialist({ ...ANA, brandIds: [9999] }), 'brandNotAssignable')
  })
})

describe('updateSpecialist', () => {
  it('CP-32: con otra lista de marcas, asigna las nuevas y deja sin especialista las que quitó', async () => {
    const specialist = await createSpecialistRecord('Ana', 'Rojas', ANA.email)
    const keptBrandId = await createBrand('Nubetec', ['PAID'], specialist.id)
    const removedBrandId = await createBrand('Datamar', ['PAID'], specialist.id)
    const addedBrandId = await createBrand('Cloudia', ['FREEMIUM'])

    const updated = await updateSpecialist(specialist.id, { ...ANA, lastName: 'Rojas Díaz', brandIds: [keptBrandId, addedBrandId] })

    expect(updated.lastName).toBe('Rojas Díaz')
    expect(updated.brands.map(brand => brand.name)).toEqual(['Cloudia', 'Nubetec'])
    expect((await prisma.brand.findUnique({ where: { id: removedBrandId } }))!.specialistId).toBeNull()
  })

  it('CP-33: con una marca a cargo de otro especialista, la traspasa', async () => {
    const other = await createSpecialistRecord('Luis', 'Vera', 'luis@example.com')
    const specialist = await createSpecialistRecord('Ana', 'Rojas', ANA.email)
    const brandId = await createBrand('Nubetec', ['PAID'], other.id)

    await updateSpecialist(specialist.id, { ...ANA, brandIds: [brandId] })

    expect((await prisma.brand.findUnique({ where: { id: brandId } }))!.specialistId).toBe(specialist.id)
  })

  it('CP-34: con su mismo correo lo guarda; con el correo de otro especialista lanza emailInUse', async () => {
    await createSpecialistRecord('Luis', 'Vera', 'luis@example.com')
    const specialist = await createSpecialistRecord('Ana', 'Rojas', ANA.email)

    await expect(updateSpecialist(specialist.id, ANA)).resolves.toMatchObject({ email: ANA.email })
    await expectServiceError(updateSpecialist(specialist.id, { ...ANA, email: 'luis@example.com' }), 'emailInUse')
  })

  it('CP-35: con un id que no existe, lanza notFound', async () => {
    await expectServiceError(updateSpecialist(9999, ANA), 'notFound')
  })
})

describe('deleteSpecialist', () => {
  it('CP-36: con marcas Administra Licen a cargo, lo elimina y deja esas marcas sin especialista', async () => {
    const specialist = await createSpecialistRecord('Ana', 'Rojas', ANA.email)
    const brandId = await createBrand('Nubetec', ['PAID'], specialist.id)

    await deleteSpecialist(specialist.id)

    expect(await prisma.specialist.count()).toBe(0)
    expect(await prisma.brand.findUnique({ where: { id: brandId } })).toMatchObject({ specialistId: null, administration: 'LICENSING' })
  })

  it('CP-37: con un id que no existe, lanza notFound', async () => {
    await expectServiceError(deleteSpecialist(9999), 'notFound')
  })
})

describe('getSpecialistIndicators', () => {
  it('CP-38: con 2 especialistas (uno sin marcas) y 3 marcas no gratuitas, calcula los indicadores', async () => {
    const ana = await createSpecialistRecord('Ana', 'Rojas', ANA.email)
    await createSpecialistRecord('Luis', 'Vera', 'luis@example.com')
    await createBrand('Nubetec', ['PAID'], ana.id)
    await createBrand('Datamar', ['INCLUDED'], ana.id)
    await createBrand('Cloudia', [null])
    await createBrand('Librecod', ['FREE'])

    expect(await getSpecialistIndicators()).toEqual({
      specialists: 2,
      assignedBrands: 2,
      assignableBrands: 3,
      brandsPerSpecialist: 1,
      withoutBrands: 1
    })
  })

  it('CP-39: sin especialistas, el promedio es 0', async () => {
    expect((await getSpecialistIndicators()).brandsPerSpecialist).toBe(0)
  })
})

describe('marcas que pasaron a ser gratuitas', () => {
  it('CP-201: una marca asignada que quedó gratuita no cuenta en su especialista y permite guardar la ficha', async () => {
    const ana = await createSpecialistRecord('Ana', 'Rojas', ANA.email)
    await createBrand('Nubetec', ['PAID'], ana.id)
    await createBrand('Librecod', ['FREE', 'FREE'], ana.id)

    const specialist = (await getSpecialists())[0]!
    const updated = await updateSpecialist(ana.id, { ...ANA, lastName: 'Rojas Díaz', brandIds: specialist.brands.map(brand => brand.id) })

    expect(specialist.brands.map(brand => brand.name)).toEqual(['Nubetec'])
    expect(updated).toMatchObject({ lastName: 'Rojas Díaz', brands: [{ name: 'Nubetec' }] })
    expect(await getSpecialistIndicators()).toMatchObject({ assignedBrands: 1, assignableBrands: 1 })
  })

  it('CP-202: si la marca vuelve a tener un producto no gratuito, recupera a su especialista', async () => {
    const ana = await createSpecialistRecord('Ana', 'Rojas', ANA.email)
    const brandId = await createBrand('Librecod', ['FREE'], ana.id)
    expect((await getSpecialists())[0]!.brands).toEqual([])

    await prisma.product.updateMany({ where: { brandId }, data: { paymentType: 'PAID' } })

    expect((await getSpecialists())[0]!.brands).toEqual([{ id: brandId, name: 'Librecod' }])
  })
})

describe('getAssignableBrands', () => {
  it('CP-40: excluye las marcas con todos sus productos Free e incluye las sin productos o con pendientes, en orden', async () => {
    await createBrand('Librecod', ['FREE', 'FREE'])
    await createBrand('Nubetec', ['FREE', 'PAID'])
    await createBrand('Datamar')
    await createBrand('Ébano', ['FREE', null])

    expect((await getAssignableBrands()).map(brand => brand.name)).toEqual(['Datamar', 'Ébano', 'Nubetec'])
  })
})
