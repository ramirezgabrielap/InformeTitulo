import type { ProductChange, ProductChangeGroup } from '../../../shared/types/reports'
import type { listUploadedProducts } from '../../repositories/uploadedInstallationRepository'
import { compareSpanish } from '../compareSpanish'

type UploadedProduct = Awaited<ReturnType<typeof listUploadedProducts>>[number]

export function compareProductUploads(latestRows: UploadedProduct[], previousRows: UploadedProduct[], topSize: number) {
  const changes = new Map<number, ProductChange>()
  for (const { id, name, brand, installations } of previousRows) changes.set(id, { name, brand, previous: installations, current: 0 })
  for (const { id, name, brand, installations } of latestRows) {
    changes.set(id, { name, brand, previous: changes.get(id)?.previous ?? 0, current: installations })
  }
  const rows = [...changes.values()]
  const difference = (row: ProductChange) => row.current - row.previous
  const pickTop = (selected: ProductChange[], compare: (a: ProductChange, b: ProductChange) => number): ProductChangeGroup => {
    const sorted = selected.sort((a, b) => compare(a, b) || compareSpanish(a.name, b.name))
    return { rows: sorted.slice(0, topSize), total: selected.length }
  }

  return {
    increases: pickTop(rows.filter(row => difference(row) > 0), (a, b) => difference(b) - difference(a)),
    decreases: pickTop(rows.filter(row => difference(row) < 0), (a, b) => difference(a) - difference(b)),
    unchanged: pickTop(rows.filter(row => difference(row) === 0), (a, b) => b.current - a.current)
  }
}
