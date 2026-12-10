import ExcelJS from 'exceljs'
import { findLatestSucceededUpload } from '../../repositories/dataUploadRepository'
import { listUploadedProducts } from '../../repositories/uploadedInstallationRepository'
import { formatDataDate } from '../../../shared/utils/formatUploadNumber'
import { AUTHORIZATION_LABELS, PAYMENT_TYPE_LABELS } from '../../../shared/utils/productLabels'
import { compareSpanish } from '../compareSpanish'
import { toMonthKey } from '../../utils/monthKey'
import { findPreviousMonthlyClose } from './monthlyCloseService'

const PENDING = 'Pendiente'
const NO_VALUE = '—'
const NEW = 'Nuevo'
const HEADERS = ['Marca', 'Producto', 'Autorización', 'Tipo de pago', 'Instalaciones', 'Delta vs. cierre anterior']
const COLUMN_WIDTHS = [32, 48, 16, 14, 15, 24]
const NUMBER_FORMAT = '#,##0'
const DELTA_FORMAT = '+#,##0;-#,##0;0'
const HEADER_FILL: ExcelJS.Fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE8EEF7' } }

export async function getCommitteeMatrix() {
  const latest = await findLatestSucceededUpload()
  if (!latest) return null
  const previousClose = await findPreviousMonthlyClose(toMonthKey(latest.dataDate))
  const [products, previousProducts] = await Promise.all([
    listUploadedProducts(latest.id),
    listUploadedProducts(previousClose?.dataUploadId ?? null)
  ])
  const previousInstallations = new Map(previousProducts.map(product => [product.id, product.installations]))

  const rows = products
    .map(product => ({
      brand: product.brand,
      product: product.name,
      authorization: product.paymentType && product.authorization ? AUTHORIZATION_LABELS[product.authorization] : PENDING,
      paymentType: product.paymentType && product.authorization ? PAYMENT_TYPE_LABELS[product.paymentType] : PENDING,
      installations: product.installations,
      previous: previousInstallations.get(product.id) ?? null
    }))
    .sort((a, b) => compareSpanish(a.brand, b.brand) || compareSpanish(a.product, b.product))

  const isPaid = (product: typeof products[number]) => product.paymentType === 'PAID' && product.authorization !== null
  const paid = products.filter(isPaid)

  return {
    latestDate: latest.dataDate,
    previousCloseDate: previousClose?.dataDate ?? null,
    rows,
    totals: {
      installations: sumInstallations(products),
      paid: sumInstallations(paid),
      unauthorized: sumInstallations(paid.filter(product => product.authorization === 'UNAUTHORIZED'))
    }
  }
}

type CommitteeMatrix = NonNullable<Awaited<ReturnType<typeof getCommitteeMatrix>>>

export async function buildCommitteeMatrixWorkbook(matrix: CommitteeMatrix) {
  const workbook = new ExcelJS.Workbook()
  const sheet = workbook.addWorksheet('Matriz Comité EETT')
  const hasPreviousClose = matrix.previousCloseDate !== null
  const { installations, paid, unauthorized } = matrix.totals

  sheet.addRow(['Matriz para el Comité EETT']).font = { bold: true, size: 14 }
  sheet.addRow(['Corte', formatDataDate(matrix.latestDate)])
  sheet.addRow(['Cierre anterior', hasPreviousClose ? formatDataDate(matrix.previousCloseDate!) : NO_VALUE])
  sheet.addRow(['Instalaciones totales', installations])
  sheet.addRow(['Instalaciones de Pago', paid])
  sheet.addRow(['Pago no autorizadas', unauthorized])
  sheet.addRow(['% Pago no autorizado', paid === 0 ? 0 : unauthorized / paid])
  for (let row = 2; row <= 7; row++) sheet.getCell(row, 1).font = { bold: true }
  for (let row = 4; row <= 6; row++) sheet.getCell(row, 2).numFmt = NUMBER_FORMAT
  sheet.getCell(7, 2).numFmt = '0.0%'
  sheet.addRow([])

  const header = sheet.addRow(HEADERS)
  header.font = { bold: true }
  header.eachCell((cell) => {
    cell.fill = HEADER_FILL
  })
  const headerRow = header.number

  for (const row of matrix.rows) {
    const delta = !hasPreviousClose ? NO_VALUE : row.previous === null ? NEW : row.installations - row.previous
    sheet.addRow([row.brand, row.product, row.authorization, row.paymentType, row.installations, delta])
  }

  const total = sheet.addRow(['Total', '', '', '', installations, ''])
  total.font = { bold: true }

  sheet.columns.forEach((column, index) => {
    column.width = COLUMN_WIDTHS[index]
  })
  sheet.getColumn(5).numFmt = NUMBER_FORMAT
  sheet.getColumn(6).numFmt = DELTA_FORMAT
  sheet.getColumn(6).alignment = { horizontal: 'right' }
  sheet.views = [{ state: 'frozen', ySplit: headerRow }]
  sheet.autoFilter = { from: { row: headerRow, column: 1 }, to: { row: headerRow + matrix.rows.length, column: HEADERS.length } }

  return Buffer.from(await workbook.xlsx.writeBuffer())
}

function sumInstallations(products: { installations: number }[]) {
  return products.reduce((total, product) => total + product.installations, 0)
}
