import type { PaymentType, ProductAuthorization } from '../../../shared/types/catalogs'
import type { BrandInput } from '../../../shared/schemas/brandSchema'
import type { ProductInput } from '../../../shared/schemas/productSchema'
import type { ReportPdfQuery } from '../../../shared/schemas/reportPdfSchema'
import { REPORT_PAGES } from '../../../shared/schemas/reportPdfSchema'
import type { SettingKey } from '../../../shared/schemas/settingSchema'
import type { SpecialistInput } from '../../../shared/schemas/specialistSchema'
import type { CreateUserInput, UpdateUserInput } from '../../../shared/schemas/userSchema'
import { formatMonth } from '../../../shared/utils/formatMonth'
import { formatDataDate, formatUploadNumber } from '../../../shared/utils/formatUploadNumber'
import { AUTHORIZATION_LABELS, PAYMENT_TYPE_LABELS } from '../../../shared/utils/productLabels'
import { SETTING_LABELS } from '../../../shared/utils/settingLabels'
import { findBrandById, listBrandNames } from '../../repositories/brandRepository'
import { findUploadById } from '../../repositories/dataUploadRepository'
import { findProductById } from '../../repositories/productRepository'
import { findSettingValue } from '../../repositories/settingRepository'
import { findSpecialistById } from '../../repositories/specialistRepository'
import { findUserById } from '../../repositories/userRepository'

const PENDING = 'Pendiente'
const NO_SPECIALIST = 'sin especialista'
const ADMINISTRATION_LABELS = { LICENSING: 'Administra Licen', EXTERNAL: 'Marca Externa' } as const


function count(value: number, singular: string, plural: string) {
  return `${value.toLocaleString('es-CL')} ${value === 1 ? singular : plural}`
}

function quote(text: string) {
  return `«${text}»`
}

function fullName(person: { name: string, lastName: string }) {
  return `${person.name} ${person.lastName}`
}

function classification({ paymentType, authorization }: { paymentType: PaymentType | null, authorization: ProductAuthorization | null }) {
  return paymentType && authorization ? `${PAYMENT_TYPE_LABELS[paymentType]} · ${AUTHORIZATION_LABELS[authorization]}` : PENDING
}

function change(label: string, before: string, after: string) {
  return before === after ? [] : [`${label} ${before} → ${after}`]
}

function withChanges(subject: string, changes: string[]) {
  return changes.length ? `${subject}: ${changes.join('; ')}` : `${subject} sin cambios`
}

async function findSpecialistName(id: number | null) {
  const specialist = id === null ? null : await findSpecialistById(id)
  return specialist ? fullName(specialist) : NO_SPECIALIST
}

export async function describeProductCreation(input: ProductInput) {
  const brand = await findBrandById(input.brandId)
  return `Creó el producto ${quote(input.name)} de la marca ${quote(brand?.name ?? '')}: ${classification(input)}`
}

export async function describeProductUpdate(id: number, input: ProductInput) {
  const product = await findProductById(id)
  if (!product) return ''
  const brand = product.brand.id === input.brandId ? product.brand : await findBrandById(input.brandId)
  const before = classification(product)
  const after = classification(input)
  const changes = [
    ...change('nombre', quote(product.name), quote(input.name)),
    ...change('marca', quote(product.brand.name), quote(brand?.name ?? ''))
  ]
  if (before === PENDING && after !== PENDING && changes.length === 0) return `Clasificó ${quote(input.name)}: ${after}`
  return withChanges(`Editó el producto ${quote(product.name)}`, [...changes, ...change('clasificación', before, after)])
}

export async function describeProductDeletion(id: number) {
  const product = await findProductById(id)
  return product ? `Eliminó el producto ${quote(product.name)} de la marca ${quote(product.brand.name)}` : ''
}

export async function describeBrandCreation(input: BrandInput) {
  const specialist = input.specialistId === null ? '' : ` a cargo de ${await findSpecialistName(input.specialistId)}`
  return `Creó la marca ${quote(input.name)} (${ADMINISTRATION_LABELS[input.administration]})${specialist}`
}

export async function describeBrandUpdate(id: number, input: BrandInput) {
  const brand = await findBrandById(id)
  if (!brand) return ''
  const beforeSpecialist = brand.specialist ? fullName(brand.specialist) : NO_SPECIALIST
  const afterSpecialist = brand.isFree ? NO_SPECIALIST : await findSpecialistName(input.specialistId)
  const changes = [
    ...change('nombre', quote(brand.name), quote(input.name)),
    ...change('administración', brand.administration ? ADMINISTRATION_LABELS[brand.administration] : PENDING, ADMINISTRATION_LABELS[input.administration])
  ]
  if (beforeSpecialist === NO_SPECIALIST && afterSpecialist !== NO_SPECIALIST && changes.length === 0) {
    return `Asignó a ${afterSpecialist} a la marca ${quote(input.name)}`
  }
  return withChanges(`Editó la marca ${quote(brand.name)}`, [...changes, ...change('especialista', beforeSpecialist, afterSpecialist)])
}

export async function describeBrandDeletion(id: number) {
  const brand = await findBrandById(id)
  return brand ? `Eliminó la marca ${quote(brand.name)}` : ''
}

export async function describeBrandLogoChange(id: number, isRemoved: boolean) {
  const brand = await findBrandById(id)
  if (!brand) return ''
  return `${isRemoved ? 'Quitó' : 'Cambió'} el logo de la marca ${quote(brand.name)}`
}

async function listQuotedBrandNames(ids: number[]) {
  if (ids.length === 0) return ''
  const names = new Map((await listBrandNames()).map(brand => [brand.id, brand.name]))
  return ids.map(id => quote(names.get(id) ?? '')).join(', ')
}

export async function describeSpecialistCreation(input: SpecialistInput) {
  const brands = await listQuotedBrandNames(input.brandIds)
  return `Creó al especialista ${quote(fullName(input))}${brands ? ` con las marcas ${brands}` : ''}`
}

export async function describeSpecialistUpdate(id: number, input: SpecialistInput) {
  const specialist = await findSpecialistById(id)
  if (!specialist) return ''
  const beforeIds = specialist.brands.map(brand => brand.id)
  const added = await listQuotedBrandNames(input.brandIds.filter(brandId => !beforeIds.includes(brandId)))
  const removed = await listQuotedBrandNames(beforeIds.filter(brandId => !input.brandIds.includes(brandId)))
  return withChanges(`Editó al especialista ${quote(fullName(specialist))}`, [
    ...change('nombre', quote(fullName(specialist)), quote(fullName(input))),
    ...change('correo', specialist.email, input.email),
    ...(added ? [`asignó ${added}`] : []),
    ...(removed ? [`quitó ${removed}`] : [])
  ])
}

export async function describeSpecialistDeletion(id: number) {
  const specialist = await findSpecialistById(id)
  return specialist ? `Eliminó al especialista ${quote(fullName(specialist))}` : ''
}

export function describeUserCreation(input: CreateUserInput) {
  return `Creó el usuario básico ${quote(input.name)} (${input.email})`
}

export async function describeUserUpdate(id: number, input: UpdateUserInput) {
  const user = await findUserById(id)
  if (!user) return ''
  return withChanges(`Editó el usuario ${quote(user.name)}`, [
    ...change('nombre', quote(user.name), quote(input.name)),
    ...change('correo', user.email, input.email),
    ...(input.password ? ['cambió la contraseña'] : [])
  ])
}

export async function describeUserDeletion(id: number) {
  const user = await findUserById(id)
  return user ? `Eliminó el usuario ${quote(user.name)}` : ''
}

export async function describeSettingUpdate(key: SettingKey, value: number) {
  const before = await findSettingValue(key)
  return `Cambió ${quote(SETTING_LABELS[key].name)} de ${before ?? '—'} % a ${value} %`
}

export async function describeUpload(id: number) {
  const upload = await findUploadById(id)
  if (!upload) return ''
  const number = formatUploadNumber(id)
  const date = formatDataDate(upload.dataDate)
  if (upload.status === 'FAILED') return `La carga ${number} falló (datos del ${date}, ${count(upload.errors.length, 'error', 'errores')})`
  if (upload.status === 'DELETED') return `Eliminó la carga ${number} (datos del ${date})`
  return `Realizó la carga ${number} (datos del ${date}, ${count(upload._count.installations, 'fila', 'filas')})`
}

export function describePdfExport({ report, month }: ReportPdfQuery) {
  return `Exportó el PDF del Reporte ${REPORT_PAGES[report]}${month ? ` de ${formatMonth(month)}` : ''}`
}

export function describeMatrixExport(latestDate: Date) {
  return `Exportó el XLSX de la matriz para el Comité (corte ${formatDataDate(latestDate)})`
}
