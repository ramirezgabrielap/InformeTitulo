import { createHash } from 'node:crypto'
import type { UploadRowError } from '../../../shared/types/dataUploads'
import { formatDataDate } from '../../../shared/utils/formatUploadNumber'
import type { SpreadsheetCell } from '../../utils/readSpreadsheet'

type Column = 'date' | 'product' | 'brand' | 'installations'

const HEADER_ALIASES: Record<Column, string[]> = {
  date: ['fecha', 'date'],
  product: ['software', 'product', 'producto'],
  brand: ['fabricante', 'brand', 'marca'],
  installations: ['instalaciones', 'cantidad', 'count']
}
const COLUMN_LABELS: Record<Column, string> = {
  date: 'Fecha',
  product: 'Producto',
  brand: 'Marca',
  installations: 'Instalaciones'
}
const DAY_FIRST = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})(?:[ T].*)?$/
const YEAR_FIRST = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T].*)?$/

export interface UploadRow {
  product: string
  brand: string
  installations: number
}

export interface ParsedUpload {
  dataDate: Date | null
  rows: UploadRow[]
  errors: UploadRowError[]
  contentHash: string
}

export function parseUploadTable(table: SpreadsheetCell[][]): ParsedUpload {
  const [header = [], ...body] = table
  const { positions, errors } = findColumns(header)
  if (!positions) return { dataDate: null, rows: [], errors, contentHash: '' }

  let dataDate: Date | null = null
  const rowsByName = new Map<string, UploadRow>()
  body.forEach((cells, index) => {
    if (cells.every(isBlank)) return
    const addError = (column: Column, problem: string) =>
      errors.push({ row: index + 2, column: COLUMN_LABELS[column], problem })

    const date = parseDate(cells[positions.date])
    if (!date) addError('date', isBlank(cells[positions.date]) ? 'Falta la fecha.' : 'La fecha no es válida (usa dd-mm-aaaa, dd/mm/aaaa o aaaa-mm-dd).')
    else if (!dataDate) dataDate = date
    else if (date.getTime() !== dataDate.getTime()) addError('date', `La fecha es distinta a la del resto del archivo (${formatDataDate(dataDate)}).`)

    const product = toText(cells[positions.product])
    if (!product) addError('product', 'Falta el nombre del producto.')
    const brand = toText(cells[positions.brand])
    if (!brand) addError('brand', 'Falta la marca.')
    const installations = parseInstallations(cells[positions.installations])
    if (installations === null) addError('installations', 'Las instalaciones deben ser un número entero mayor o igual a 0.')

    if (!product || !brand || installations === null) return
    const existing = rowsByName.get(product.toLowerCase())
    if (existing) existing.installations += installations
    else rowsByName.set(product.toLowerCase(), { product, brand, installations })
  })

  if (!dataDate && !errors.length) errors.push({ row: 1, column: COLUMN_LABELS.date, problem: 'El archivo no tiene filas.' })
  const rows = [...rowsByName.values()]
  return { dataDate, rows, errors, contentHash: hashRows(rows) }
}

function findColumns(header: SpreadsheetCell[]) {
  const names = header.map(cell => normalizeHeader(toText(cell)))
  const errors: UploadRowError[] = []
  if (!HEADER_ALIASES.date.includes(names[0] ?? '')) {
    errors.push({ row: 1, column: COLUMN_LABELS.date, problem: 'La primera columna debe ser Fecha (o Date).' })
  }
  const positions = { date: 0, product: -1, brand: -1, installations: -1 }
  for (const column of ['product', 'brand', 'installations'] as const) {
    positions[column] = names.findIndex((name, index) => index > 0 && HEADER_ALIASES[column].includes(name))
    if (positions[column] === -1) {
      errors.push({ row: 1, column: COLUMN_LABELS[column], problem: `No se encontró la columna (${HEADER_ALIASES[column].join(', ')}).` })
    }
  }
  return { positions: errors.length ? null : positions, errors }
}

function normalizeHeader(text: string) {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

function toText(cell: SpreadsheetCell | undefined) {
  if (cell === null || cell === undefined) return ''
  return String(cell).trim()
}

function isBlank(cell: SpreadsheetCell | undefined) {
  return toText(cell) === ''
}

function parseDate(cell: SpreadsheetCell | undefined) {
  if (cell instanceof Date) return toUtcDate(cell.getUTCFullYear(), cell.getUTCMonth() + 1, cell.getUTCDate())
  const text = toText(cell)
  const dayFirst = DAY_FIRST.exec(text)
  if (dayFirst) return toUtcDate(Number(dayFirst[3]), Number(dayFirst[2]), Number(dayFirst[1]))
  const yearFirst = YEAR_FIRST.exec(text)
  if (yearFirst) return toUtcDate(Number(yearFirst[1]), Number(yearFirst[2]), Number(yearFirst[3]))
  return null
}

function toUtcDate(year: number, month: number, day: number) {
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? date : null
}

function parseInstallations(cell: SpreadsheetCell | undefined) {
  if (typeof cell === 'number') return Number.isInteger(cell) && cell >= 0 ? cell : null
  const text = toText(cell)
  return /^\d+$/.test(text) ? Number(text) : null
}

function hashRows(rows: UploadRow[]) {
  const sorted = [...rows].sort((a, b) => a.product.toLowerCase().localeCompare(b.product.toLowerCase()))
  return createHash('sha256').update(JSON.stringify(sorted)).digest('hex')
}
