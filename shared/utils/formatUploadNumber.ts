export function formatUploadNumber(id: number) {
  return `N° ${String(id).padStart(4, '0')}`
}

export function formatDataDate(date: string | Date) {
  return new Date(date).toISOString().slice(0, 10).split('-').reverse().join('-')
}
