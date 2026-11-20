import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PrismaClient } from '../server/generated/prisma/client'
import type { ServiceError } from '../server/services/serviceError'
import { getBrandLogo, MAX_LOGO_BYTES, removeBrandLogo, saveBrandLogo } from '../server/services/brands/brandLogoService'
import { deleteBrand } from '../server/services/brands/brandService'
import { createTestDatabase } from './helpers/createTestDatabase'

let prisma: PrismaClient
let logosPath: string

vi.mock('../server/utils/database', async (importOriginal) => {
  const original = await importOriginal<typeof import('../server/utils/database')>()
  return { ...original, getPrisma: () => Promise.resolve(prisma) }
})

vi.mock('../server/utils/logosPath', () => ({ getLogosPath: () => logosPath }))

beforeEach(async () => {
  await prisma?.$disconnect()
  prisma = await createTestDatabase()
  if (logosPath) rmSync(logosPath, { recursive: true, force: true })
  logosPath = mkdtempSync(join(tmpdir(), 'cencompliance-logos-'))
})

afterAll(async () => {
  await prisma.$disconnect()
  rmSync(logosPath, { recursive: true, force: true })
})

const PNG = new Uint8Array([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A])
const JPG = new Uint8Array([0xFF, 0xD8, 0xFF, 0xE0])
const WEBP = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50])
const SVG = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"></svg>')

function expectServiceError(promise: Promise<unknown>, reason: ServiceError['reason']) {
  return expect(promise).rejects.toMatchObject({ reason })
}

async function createBrandId() {
  const brand = await prisma.brand.create({ data: { name: 'Nubetec', administration: 'EXTERNAL' } })
  return brand.id
}

async function getLogo(id: number) {
  const brand = await prisma.brand.findUniqueOrThrow({ where: { id } })
  return brand.logo
}

describe('saveBrandLogo', () => {
  it('CP-59: con un PNG, guarda el archivo <id>.png y lo entrega con su tipo', async () => {
    const id = await createBrandId()

    await saveBrandLogo(id, PNG)

    expect(await getLogo(id)).toBe(`${id}.png`)
    const logo = await getBrandLogo(id)
    expect(logo.contentType).toBe('image/png')
    expect(new Uint8Array(logo.bytes)).toEqual(PNG)
  })

  it('CP-60: al cambiar un JPG por un WebP, borra el archivo anterior', async () => {
    const id = await createBrandId()
    await saveBrandLogo(id, JPG)

    await saveBrandLogo(id, WEBP)

    expect(await getLogo(id)).toBe(`${id}.webp`)
    expect(readdirSync(logosPath)).toEqual([`${id}.webp`])
  })

  it('CP-61: con un SVG, lo rechaza y no guarda nada', async () => {
    const id = await createBrandId()

    await expectServiceError(saveBrandLogo(id, SVG), 'invalidLogo')
    expect(await getLogo(id)).toBeNull()
    expect(readdirSync(logosPath)).toEqual([])
  })

  it('CP-62: con un PNG de más de 500 KB, lo rechaza', async () => {
    const id = await createBrandId()
    const bigPng = new Uint8Array(MAX_LOGO_BYTES + 1)
    bigPng.set(PNG)

    await expectServiceError(saveBrandLogo(id, bigPng), 'invalidLogo')
  })

  it('CP-63: marca que no existe, la rechaza', async () => {
    await expectServiceError(saveBrandLogo(999, PNG), 'notFound')
  })
})

describe('removeBrandLogo', () => {
  it('CP-64: quita el logo y borra su archivo; sin logo no hace nada', async () => {
    const id = await createBrandId()
    await saveBrandLogo(id, PNG)

    await removeBrandLogo(id)
    await removeBrandLogo(id)

    expect(await getLogo(id)).toBeNull()
    expect(readdirSync(logosPath)).toEqual([])
    await expectServiceError(getBrandLogo(id), 'notFound')
  })
})

describe('deleteBrand con logo', () => {
  it('CP-65: al eliminar la marca, borra su logo', async () => {
    const id = await createBrandId()
    await saveBrandLogo(id, PNG)

    await deleteBrand(id)

    expect(existsSync(join(logosPath, `${id}.png`))).toBe(false)
  })
})
