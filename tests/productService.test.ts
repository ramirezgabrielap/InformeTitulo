import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Authorization, PaymentType, PrismaClient } from '../server/generated/prisma/client'
import type { ServiceError } from '../server/services/serviceError'
import {
  createProduct, deleteProduct, getProductIndicators, getProducts, updateProduct
} from '../server/services/products/productService'
import { productListQuerySchema } from '../shared/schemas/productSchema'
import { addUploadedInstallations } from './helpers/addUploadedInstallations'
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

async function createBrandId(name = 'Nubetec') {
  const brand = await prisma.brand.create({ data: { name, administration: 'EXTERNAL' } })
  return brand.id
}

async function createProductRecord(
  name: string,
  brandId: number,
  paymentType: PaymentType | null = 'PAID',
  authorization: Authorization | null = 'AUTHORIZED',
  installations = 0
) {
  const product = await prisma.product.create({ data: { name, brandId, paymentType, authorization } })
  if (installations > 0) await addUploadedInstallations(prisma, product.id, installations)
  return product.id
}

function query(values: Record<string, string> = {}) {
  return productListQuerySchema.parse(values)
}

describe('getProducts', () => {
  it('CP-66: sin filtros, entrega la primera página ordenada por nombre y el total', async () => {
    const brandId = await createBrandId()
    for (const name of ['Delta', 'Alfa', 'Charlie', 'Bravo']) await createProductRecord(name, brandId)

    const page = await getProducts({ ...query(), pageSize: 25 })

    expect(page.total).toBe(4)
    expect(page.rows.map(row => row.name)).toEqual(['Alfa', 'Bravo', 'Charlie', 'Delta'])
    expect(page.rows[0]!.brand).toEqual({ id: brandId, name: 'Nubetec' })
  })

  it('CP-67: página 2 de 25 en orden descendente, entrega los que siguen', async () => {
    const brandId = await createBrandId()
    for (let index = 1; index <= 30; index++) await createProductRecord(`Producto ${String(index).padStart(2, '0')}`, brandId)

    const page = await getProducts(query({ page: '2', pageSize: '25', isDescending: 'true' }))

    expect(page.total).toBe(30)
    expect(page.rows.map(row => row.name)).toEqual(['Producto 05', 'Producto 04', 'Producto 03', 'Producto 02', 'Producto 01'])
  })

  it('CP-80: ordena sin distinguir mayúsculas de minúsculas', async () => {
    const brandId = await createBrandId()
    for (const name of ['AWB Host', 'Access 2003', 'adobe Reader', 'AX88772C']) await createProductRecord(name, brandId)

    const page = await getProducts(query())

    expect(page.rows.map(row => row.name)).toEqual(['Access 2003', 'adobe Reader', 'AWB Host', 'AX88772C'])
  })

  it('CP-68: busca por nombre del producto o de la marca, sin importar mayúsculas', async () => {
    const nubetec = await createBrandId('Nubetec')
    const otra = await createBrandId('Otra')
    await createProductRecord('Visor', nubetec)
    await createProductRecord('Editor NUBE', otra)
    await createProductRecord('Planilla', otra)

    const page = await getProducts(query({ search: 'nube' }))

    expect(page.rows.map(row => row.name)).toEqual(['Editor NUBE', 'Visor'])
  })

  it('CP-69: combina los filtros de marca, tipo de pago y autorización', async () => {
    const nubetec = await createBrandId('Nubetec')
    const otra = await createBrandId('Otra')
    await createProductRecord('Buscado', nubetec, 'PAID', 'UNAUTHORIZED')
    await createProductRecord('Otra marca', otra, 'PAID', 'UNAUTHORIZED')
    await createProductRecord('Gratis', nubetec, 'FREE', 'UNAUTHORIZED')
    await createProductRecord('Autorizado', nubetec, 'PAID', 'AUTHORIZED')

    const page = await getProducts(query({
      brandId: String(nubetec), paymentType: 'PAID', authorization: 'UNAUTHORIZED'
    }))

    expect(page.rows.map(row => row.name)).toEqual(['Buscado'])
  })

  it('CP-70: filtro de clasificación, separa pendientes (sin tipo de pago o sin autorización) de clasificados', async () => {
    const brandId = await createBrandId()
    await createProductRecord('Clasificado', brandId)
    await createProductRecord('Sin tipo', brandId, null, 'AUTHORIZED')
    await createProductRecord('Sin autorización', brandId, 'FREE', null)

    const pending = await getProducts(query({ classification: 'pending' }))
    const classified = await getProducts(query({ classification: 'classified' }))

    expect(pending.rows.map(row => row.name)).toEqual(['Sin autorización', 'Sin tipo'])
    expect(classified.rows.map(row => row.name)).toEqual(['Clasificado'])
  })
})

describe('productListQuerySchema', () => {
  it('CP-71: sin parámetros usa página 1 de 25 y orden ascendente; rechaza un tamaño de página no permitido', () => {
    expect(query()).toMatchObject({ page: 1, pageSize: 25, search: '', isDescending: false })
    expect(productListQuerySchema.safeParse({ pageSize: '30' }).success).toBe(false)
  })
})

describe('getProductIndicators', () => {
  it('CP-72: cuenta pago, autorizados, no autorizados e instalaciones (total y de pago)', async () => {
    const brandId = await createBrandId()
    await createProductRecord('Pago 1', brandId, 'PAID', 'AUTHORIZED', 100)
    await createProductRecord('Pago 2', brandId, 'PAID', 'UNAUTHORIZED', 50)
    await createProductRecord('Libre', brandId, 'FREE', 'AUTHORIZED', 30)
    await createProductRecord('Pendiente', brandId, null, null, 20)

    expect(await getProductIndicators()).toEqual({
      products: 4, paid: 2, authorized: 2, unauthorized: 1, installations: 200, paidInstallations: 150
    })
  })
})

describe('instalaciones desde la última carga', () => {
  it('CP-88: usa la carga exitosa con la fecha de datos más reciente, sin importar el orden de subida', async () => {
    const brandId = await createBrandId()
    const visor = await createProductRecord('Visor', brandId, 'PAID', 'AUTHORIZED')
    const editor = await createProductRecord('Editor', brandId, 'FREE', 'AUTHORIZED')
    await addUploadedInstallations(prisma, visor, 40, '2026-11-17')
    await addUploadedInstallations(prisma, visor, 10, '2026-11-03')
    await addUploadedInstallations(prisma, editor, 99, '2026-11-03')
    await addUploadedInstallations(prisma, visor, 500, '2026-11-20', 'FAILED')
    await addUploadedInstallations(prisma, visor, 700, '2026-11-21', 'DELETED')

    const { rows } = await getProducts(query())

    expect(rows.map(row => [row.name, row.installations])).toEqual([['Editor', 0], ['Visor', 40]])
    expect(await getProductIndicators()).toMatchObject({ installations: 40, paidInstallations: 40 })
  })

  it('CP-89: sin cargas exitosas, las instalaciones son 0', async () => {
    const brandId = await createBrandId()
    const visor = await createProductRecord('Visor', brandId)
    await addUploadedInstallations(prisma, visor, 500, '2026-11-20', 'FAILED')

    const { rows } = await getProducts(query())

    expect(rows[0]!.installations).toBe(0)
    expect(await getProductIndicators()).toMatchObject({ installations: 0, paidInstallations: 0 })
  })
})

describe('createProduct', () => {
  it('CP-73: con datos válidos, lo crea pendiente de aparecer en una carga (0 instalaciones)', async () => {
    const brandId = await createBrandId()

    const { id } = await createProduct({ name: 'Visor', brandId, paymentType: 'FREEMIUM', authorization: 'AUTHORIZED' })

    const product = await prisma.product.findUniqueOrThrow({ where: { id } })
    expect(product).toMatchObject({ name: 'Visor', brandId, paymentType: 'FREEMIUM' })
    const page = await getProducts(query())
    expect(page.rows[0]!.installations).toBe(0)
  })

  it('CP-74: nombre que ya existe, lo rechaza', async () => {
    const brandId = await createBrandId()
    await createProductRecord('Visor', brandId)

    await expectServiceError(
      createProduct({ name: 'Visor', brandId, paymentType: 'PAID', authorization: 'AUTHORIZED' }), 'nameInUse')
  })

  it('CP-79: nombre que solo cambia en mayúsculas, lo rechaza', async () => {
    const brandId = await createBrandId()
    await createProductRecord('Podman', brandId)

    await expectServiceError(
      createProduct({ name: 'podman', brandId, paymentType: 'FREE', authorization: 'AUTHORIZED' }), 'nameInUse')
  })

  it('CP-75: marca que no existe, lo rechaza', async () => {
    await expectServiceError(
      createProduct({ name: 'Visor', brandId: 999, paymentType: 'PAID', authorization: 'AUTHORIZED' }), 'brandNotFound')
  })
})

describe('updateProduct', () => {
  it('CP-76: clasifica un pendiente y conserva sus instalaciones', async () => {
    const brandId = await createBrandId()
    const id = await createProductRecord('Visor', brandId, null, null, 75)

    await updateProduct(id, { name: 'Visor', brandId, paymentType: 'PAID', authorization: 'UNAUTHORIZED' })

    const { rows } = await getProducts(query())
    expect(rows[0]).toMatchObject({ paymentType: 'PAID', authorization: 'UNAUTHORIZED', installations: 75 })
  })

  it('CP-77: producto que no existe, lo rechaza', async () => {
    const brandId = await createBrandId()

    await expectServiceError(
      updateProduct(999, { name: 'Visor', brandId, paymentType: 'PAID', authorization: 'AUTHORIZED' }), 'notFound')
  })
})

describe('deleteProduct', () => {
  it('CP-78: lo elimina; si no existe, lo rechaza', async () => {
    const brandId = await createBrandId()
    const id = await createProductRecord('Visor', brandId)

    await deleteProduct(id)

    expect(await prisma.product.count()).toBe(0)
    await expectServiceError(deleteProduct(id), 'notFound')
  })
})
