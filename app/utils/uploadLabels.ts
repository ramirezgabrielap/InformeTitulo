import type { DataUploadStatus } from '#shared/types/dataUploads'

export const UPLOAD_STATUS_LABELS: Record<DataUploadStatus, string> = {
  SUCCEEDED: 'Exitosa',
  FAILED: 'Fallida',
  DELETED: 'Eliminada'
}

const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
]

export function formatMonth(month: string) {
  const [year, monthNumber] = month.split('-').map(Number) as [number, number]
  return `${MONTH_NAMES[monthNumber - 1]} ${year}`
}

export function formatDateTime(value: string) {
  const date = new Date(value)
  const pad = (part: number) => String(part).padStart(2, '0')
  return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}
