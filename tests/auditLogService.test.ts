import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PrismaClient } from '../server/generated/prisma/client'
import {
  describeBrandUpdate, describeMatrixExport, describePdfExport, describeProductCreation, describeProductUpdate,
  describeSettingUpdate, describeSpecialistUpdate, describeUpload, describeUserUpdate
} from '../server/services/auditLog/auditActions'
import { getAuditLog, recordAction } from '../server/services/auditLog/auditLogService'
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

const QUERY = { page: 1, pageSize: 25 as const }

async function addEntry(createdAt: Date, section: 'PRODUCTS' | 'EXPORTS', action: string) {
  await prisma.auditLog.create({ data: { createdAt, userName: 'Ana Pérez', section, action } })
}

describe('getAuditLog', () => {
  it('CP-181: guarda la acción con el usuario y la fecha, y lista primero la más nueva', async () => {
    await recordAction('Ana Pérez', 'PRODUCTS', 'Primera')
    await recordAction('Beto Soto', 'EXPORTS', 'Segunda')
    const { rows, total } = await getAuditLog(QUERY)

    expect(total).toBe(2)
    expect(rows.map(({ userName, section, action }) => ({ userName, section, action }))).toEqual([
      { userName: 'Beto Soto', section: 'EXPORTS', action: 'Segunda' },
      { userName: 'Ana Pérez', section: 'PRODUCTS', action: 'Primera' }
    ])
    expect(rows[0]!.createdAt).toBeInstanceOf(Date)
  })

  it('CP-182: filtra por rango de días locales (incluye el día Hasta completo) y por sección', async () => {
    await addEntry(new Date(2026, 11, 1, 8, 0), 'PRODUCTS', 'Antes')
    await addEntry(new Date(2026, 11, 2, 0, 0), 'PRODUCTS', 'Inicio')
    await addEntry(new Date(2026, 11, 3, 23, 59), 'EXPORTS', 'Fin')
    await addEntry(new Date(2026, 11, 4, 0, 0), 'PRODUCTS', 'Después')

    const inRange = await getAuditLog({ ...QUERY, from: '2026-12-02', to: '2026-12-03' })
    expect(inRange.rows.map(row => row.action)).toEqual(['Fin', 'Inicio'])

    const fromOnly = await getAuditLog({ ...QUERY, from: '2026-12-03', section: 'PRODUCTS' })
    expect(fromOnly.rows.map(row => row.action)).toEqual(['Después'])
  })

  it('CP-183: pagina los resultados', async () => {
    for (let index = 0; index < 30; index++) await addEntry(new Date(2026, 11, 1, 0, index), 'PRODUCTS', `Acción ${index}`)
    const secondPage = await getAuditLog({ ...QUERY, page: 2 })

    expect(secondPage.total).toBe(30)
    expect(secondPage.rows.map(row => row.action)).toEqual(['Acción 4', 'Acción 3', 'Acción 2', 'Acción 1', 'Acción 0'])
  })
})

describe('descripciones de las acciones', () => {
  async function addBrand(name: string, specialistId: number | null = null) {
    return prisma.brand.create({ data: { name, administration: 'EXTERNAL', specialistId } })
  }

  it('CP-184: productos: clasificar un pendiente, editar varios campos, guardar sin cambios y crear', async () => {
    const nubetec = await addBrand('Nubetec')
    const orbisoft = await addBrand('Orbisoft')
    const product = await prisma.product.create({ data: { name: 'Visor', brandId: nubetec.id } })
    const classified = { name: 'Visor', brandId: nubetec.id, paymentType: 'PAID', authorization: 'UNAUTHORIZED' } as const

    expect(await describeProductUpdate(product.id, classified)).toBe('Clasificó «Visor»: Pago · No autorizado')

    await prisma.product.update({ where: { id: product.id }, data: { paymentType: 'FREE', authorization: 'AUTHORIZED' } })
    expect(await describeProductUpdate(product.id, { ...classified, name: 'Visor Pro', brandId: orbisoft.id }))
      .toBe('Editó el producto «Visor»: nombre «Visor» → «Visor Pro»; marca «Nubetec» → «Orbisoft»; clasificación Free · Autorizado → Pago · No autorizado')
    expect(await describeProductUpdate(product.id, { ...classified, paymentType: 'FREE', authorization: 'AUTHORIZED' }))
      .toBe('Editó el producto «Visor» sin cambios')
    expect(await describeProductCreation({ ...classified, name: 'Agenda' }))
      .toBe('Creó el producto «Agenda» de la marca «Nubetec»: Pago · No autorizado')
  })

  it('CP-185: marcas: asignar especialista y cambiar administración con especialista', async () => {
    const ana = await prisma.specialist.create({ data: { name: 'Ana', lastName: 'Pérez', email: 'ana@example.com' } })
    const beto = await prisma.specialist.create({ data: { name: 'Beto', lastName: 'Soto', email: 'beto@example.com' } })
    const brand = await addBrand('Orbisoft')
    const input = { name: 'Orbisoft', administration: 'EXTERNAL', specialistId: ana.id } as const

    expect(await describeBrandUpdate(brand.id, input)).toBe('Asignó a Ana Pérez a la marca «Orbisoft»')

    await prisma.brand.update({ where: { id: brand.id }, data: { specialistId: ana.id } })
    expect(await describeBrandUpdate(brand.id, { ...input, administration: 'LICENSING', specialistId: beto.id }))
      .toBe('Editó la marca «Orbisoft»: administración Marca Externa → Administra Licen; especialista Ana Pérez → Beto Soto')
  })

  it('CP-186: especialistas, usuarios y parámetros: marcas asignadas y quitadas, contraseña y valor anterior', async () => {
    const orbisoft = await addBrand('Orbisoft')
    const nubetec = await addBrand('Nubetec')
    const ana = await prisma.specialist.create({
      data: { name: 'Ana', lastName: 'Pérez', email: 'ana@example.com', brands: { connect: { id: orbisoft.id } } }
    })
    expect(await describeSpecialistUpdate(ana.id, { name: 'Ana', lastName: 'Pérez', email: 'ana@example.com', brandIds: [nubetec.id] }))
      .toBe('Editó al especialista «Ana Pérez»: asignó «Nubetec»; quitó «Orbisoft»')

    const user = await prisma.user.create({ data: { name: 'Carla Muñoz', email: 'carla@example.com', passwordHash: 'x' } })
    expect(await describeUserUpdate(user.id, { name: 'Carla Muñoz', email: 'carla@example.com', password: 'clave1234', passwordConfirmation: 'clave1234' }))
      .toBe('Editó el usuario «Carla Muñoz»: cambió la contraseña')

    expect(await describeSettingUpdate('complianceMinimum', 95)).toBe('Cambió «Compliance mínimo» de 90 % a 95 %')
  })

  it('CP-187: cargas realizada, fallida y eliminada, y exportaciones', async () => {
    const brand = await addBrand('Nubetec')
    const product = await prisma.product.create({ data: { name: 'Visor', brandId: brand.id } })
    await addUploadedInstallations(prisma, product.id, 4, '2026-12-05')
    const succeeded = await prisma.dataUpload.findFirstOrThrow({ where: { status: 'SUCCEEDED' } })
    const failed = await prisma.dataUpload.create({
      data: {
        dataDate: new Date('2026-12-06T00:00:00Z'), fileName: 'mala.xlsx', fileHash: 'mala', status: 'FAILED', userId: succeeded.userId,
        errors: { create: [{ row: 2, column: 'Fecha', problem: 'x' }, { row: 3, column: 'Fecha', problem: 'y' }] }
      }
    })

    expect(await describeUpload(succeeded.id)).toBe(`Realizó la carga N° ${String(succeeded.id).padStart(4, '0')} (datos del 05-12-2026, 1 fila)`)
    expect(await describeUpload(failed.id)).toBe(`La carga N° ${String(failed.id).padStart(4, '0')} falló (datos del 06-12-2026, 2 errores)`)
    await prisma.dataUpload.update({ where: { id: succeeded.id }, data: { status: 'DELETED' } })
    expect(await describeUpload(succeeded.id)).toBe(`Eliminó la carga N° ${String(succeeded.id).padStart(4, '0')} (datos del 05-12-2026)`)

    expect(describePdfExport({ report: 'committee', month: '2026-11' })).toBe('Exportó el PDF del Reporte Comité de noviembre 2026')
    expect(describePdfExport({ report: 'management' })).toBe('Exportó el PDF del Reporte Gestión')
    expect(describeMatrixExport(new Date('2026-12-09T00:00:00Z'))).toBe('Exportó el XLSX de la matriz para el Comité (corte 09-12-2026)')
  })
})
