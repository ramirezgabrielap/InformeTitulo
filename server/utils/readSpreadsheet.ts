import ExcelJS from 'exceljs'
import Papa from 'papaparse'
import { ServiceError } from '../services/serviceError'

export type SpreadsheetCell = string | number | Date | null

export async function readSpreadsheet(fileName: string, content: Buffer): Promise<SpreadsheetCell[][]> {
  const extension = fileName.toLowerCase().split('.').pop()
  if (extension === 'csv') return readCsv(content)
  if (extension === 'xlsx') return readXlsx(content)
  throw new ServiceError('invalidFile', 'El archivo debe ser .csv o .xlsx.')
}

function readCsv(content: Buffer) {
  return Papa.parse<string[]>(decodeText(content), { skipEmptyLines: false }).data
}

// Excel en español guarda los CSV en Windows-1252, no en UTF-8.
function decodeText(content: Buffer) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(content)
  } catch {
    return new TextDecoder('windows-1252').decode(content)
  }
}

async function readXlsx(content: Buffer) {
  const workbook = new ExcelJS.Workbook()
  try {
    await workbook.xlsx.load(content as unknown as ExcelJS.Buffer)
  } catch {
    throw new ServiceError('invalidFile', 'No se pudo leer el archivo .xlsx.')
  }
  const sheet = workbook.worksheets[0]
  if (!sheet) return []
  const rows: SpreadsheetCell[][] = []
  sheet.eachRow({ includeEmpty: true }, (row) => {
    rows.push((row.values as ExcelJS.CellValue[]).slice(1).map(toCell))
  })
  return rows
}

function toCell(value: ExcelJS.CellValue): SpreadsheetCell {
  if (value === null || value === undefined) return null
  if (typeof value === 'string' || typeof value === 'number' || value instanceof Date) return value
  if (typeof value === 'boolean') return String(value)
  if ('result' in value) return toCell(value.result as ExcelJS.CellValue)
  if ('richText' in value) return value.richText.map(part => part.text).join('')
  if ('text' in value) return String(value.text)
  return null
}
