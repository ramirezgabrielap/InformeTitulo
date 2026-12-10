import { listSucceededUploads } from '../../repositories/dataUploadRepository'
import { getCurrentMonthKey, shiftMonthKey, toMonthKey } from '../../utils/monthKey'

const MONTHS_IN_SERIES = 12

export interface MonthlyClose {
  month: string
  dataUploadId: number
  dataDate: Date
}

export async function listMonthlyCloses() {
  const uploads = await listSucceededUploads()
  const closes = new Map<string, MonthlyClose>()
  for (const { id, dataDate } of uploads) {
    const month = toMonthKey(dataDate)
    if (!closes.has(month)) closes.set(month, { month, dataUploadId: id, dataDate })
  }
  return [...closes.values()]
}

export async function findMonthlyClose(month: string) {
  const closes = await listMonthlyCloses()
  return closes.find(close => close.month === month) ?? null
}

export async function findPreviousMonthlyClose(month: string) {
  return findMonthlyClose(shiftMonthKey(month, -1))
}

export async function listMonthlyCloseSeries(month: string) {
  const closes = new Map((await listMonthlyCloses()).map(close => [close.month, close]))
  return Array.from({ length: MONTHS_IN_SERIES }, (_, index) => {
    const seriesMonth = shiftMonthKey(month, index - MONTHS_IN_SERIES + 1)
    return { month: seriesMonth, close: closes.get(seriesMonth) ?? null }
  })
}

export function isPreliminaryMonth(month: string, today = new Date()) {
  return month === getCurrentMonthKey(today)
}
