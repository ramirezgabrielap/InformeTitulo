import ExcelJS from 'exceljs'
import { describe, expect, it } from 'vitest'
import { parseUploadTable } from '../server/services/dataUploads/uploadFileParser'
import { readSpreadsheet } from '../server/utils/readSpreadsheet'

describe('parseUploadTable', () => {
  it('CP-91: acepta los encabezados en cualquier orden y une los productos que solo cambian en mayúsculas', () => {
    const parsed = parseUploadTable([
      ['fecha', 'Software', 'Count', 'Fabricante'],
      ['22/11/2026', 'Podman', '3', 'Red Hat'],
      ['22/11/2026', 'podman', '2', 'Red Hat'],
      ['', '', '', ''],
      ['22/11/2026', 'Visor', 10, 'Nubetec']
    ])

    expect(parsed.errors).toEqual([])
    expect(parsed.dataDate).toEqual(new Date('2026-11-22T00:00:00Z'))
    expect(parsed.rows).toEqual([
      { product: 'Podman', brand: 'Red Hat', installations: 5 },
      { product: 'Visor', brand: 'Nubetec', installations: 10 }
    ])
  })

  it('CP-92: lee la fecha en dd-mm-aaaa, dd/mm/aaaa, aaaa-mm-dd, con hora o como celda de fecha', () => {
    const dates = ['09-11-2026', '09/11/2026', '2026-11-09', '09/11/2026 10:30', new Date('2026-11-09T00:00:00Z')]

    for (const date of dates) {
      const parsed = parseUploadTable([['Date', 'Product', 'Brand', 'Cantidad'], [date, 'Visor', 'Nubetec', '1']])
      expect(parsed.dataDate).toEqual(new Date('2026-11-09T00:00:00Z'))
    }
  })

  it('CP-93: si la primera columna no es Fecha o falta una columna, informa los errores en la fila 1', () => {
    const parsed = parseUploadTable([['Producto', 'Marca', 'Total'], ['Visor', 'Nubetec', '1']])

    expect(parsed.rows).toEqual([])
    expect(parsed.errors.map(error => [error.row, error.column])).toEqual([
      [1, 'Fecha'], [1, 'Producto'], [1, 'Instalaciones']
    ])
  })

  it('CP-94: informa fila y columna de cada dato faltante o inválido', () => {
    const parsed = parseUploadTable([
      ['Fecha', 'Producto', 'Cantidad', 'Marca'],
      ['22/11/2026', '', '115', 'Microsoft'],
      ['22/11/2026', 'Visor', '1.5', ''],
      ['31/02/2026', 'Editor', '-3', 'Nubetec']
    ])

    expect(parsed.errors.map(error => [error.row, error.column])).toEqual([
      [2, 'Producto'], [3, 'Marca'], [3, 'Instalaciones'], [4, 'Fecha'], [4, 'Instalaciones']
    ])
    expect(parsed.rows).toEqual([])
  })

  it('CP-95: una fila con otra fecha es un error', () => {
    const parsed = parseUploadTable([
      ['Fecha', 'Producto', 'Cantidad', 'Marca'],
      ['22/11/2026', 'Visor', '1', 'Nubetec'],
      ['23/11/2026', 'Editor', '1', 'Nubetec']
    ])

    expect(parsed.errors).toEqual([
      { row: 3, column: 'Fecha', problem: 'La fecha es distinta a la del resto del archivo (22-11-2026).' }
    ])
  })

  it('CP-96: el mismo contenido da la misma huella, sin importar la fecha ni el orden de las filas', () => {
    const first = parseUploadTable([['Fecha', 'Producto', 'Cantidad', 'Marca'], ['01/11/2026', 'Visor', '1', 'Nubetec'], ['01/11/2026', 'Editor', '2', 'Nubetec']])
    const second = parseUploadTable([['Fecha', 'Marca', 'Producto', 'Cantidad'], ['02/11/2026', 'Nubetec', 'Editor', '2'], ['02/11/2026', 'Nubetec', 'Visor', '1']])
    const different = parseUploadTable([['Fecha', 'Producto', 'Cantidad', 'Marca'], ['01/11/2026', 'Visor', '9', 'Nubetec'], ['01/11/2026', 'Editor', '2', 'Nubetec']])

    expect(second.contentHash).toBe(first.contentHash)
    expect(different.contentHash).not.toBe(first.contentHash)
  })

  it('CP-97: un archivo con solo encabezados es un error', () => {
    const parsed = parseUploadTable([['Fecha', 'Producto', 'Cantidad', 'Marca']])

    expect(parsed.errors).toEqual([{ row: 1, column: 'Fecha', problem: 'El archivo no tiene filas.' }])
  })
})

describe('readSpreadsheet', () => {
  it('CP-98: lee un CSV con punto y coma guardado por Excel en Windows-1252', async () => {
    const content = Buffer.from('fecha;Producto;Count;Marca\r\n22/11/2026;Identificación Digital;1;Abitab\r\n', 'latin1')

    const table = await readSpreadsheet('Carga.CSV', content)

    expect(table[1]).toEqual(['22/11/2026', 'Identificación Digital', '1', 'Abitab'])
  })

  it('CP-99: lee un .xlsx con celdas de fecha y número', async () => {
    const workbook = new ExcelJS.Workbook()
    const sheet = workbook.addWorksheet('Hoja1')
    sheet.addRow(['Fecha', 'Producto', 'Cantidad', 'Marca'])
    sheet.addRow([new Date('2026-11-22T00:00:00Z'), 'Visor', 4, 'Nubetec'])
    const content = Buffer.from(await workbook.xlsx.writeBuffer())

    const parsed = parseUploadTable(await readSpreadsheet('carga.xlsx', content))

    expect(parsed.dataDate).toEqual(new Date('2026-11-22T00:00:00Z'))
    expect(parsed.rows).toEqual([{ product: 'Visor', brand: 'Nubetec', installations: 4 }])
  })

  it('CP-116: lee el formato final: Fecha, Producto, Marca e Instalaciones, con la fecha como texto aaaa-mm-dd', async () => {
    const workbook = new ExcelJS.Workbook()
    const sheet = workbook.addWorksheet('Hoja1')
    sheet.addRow(['Fecha', 'Producto', 'Marca', 'Instalaciones'])
    sheet.addRow(['2026-09-05', 'Visor', 'Nubetec', 3])
    sheet.addRow(['2026-09-05', 'Editor', 'Nubetec', 45])
    const content = Buffer.from(await workbook.xlsx.writeBuffer())

    const parsed = parseUploadTable(await readSpreadsheet('Set de prueba.xlsx', content))

    expect(parsed.errors).toEqual([])
    expect(parsed.dataDate).toEqual(new Date('2026-09-05T00:00:00Z'))
    expect(parsed.rows).toEqual([
      { product: 'Visor', brand: 'Nubetec', installations: 3 },
      { product: 'Editor', brand: 'Nubetec', installations: 45 }
    ])
  })

  it('CP-100: rechaza otros formatos y un .xlsx dañado', async () => {
    await expect(readSpreadsheet('carga.txt', Buffer.from('x'))).rejects.toMatchObject({ reason: 'invalidFile' })
    await expect(readSpreadsheet('carga.xlsx', Buffer.from('x'))).rejects.toMatchObject({ reason: 'invalidFile' })
  })
})
