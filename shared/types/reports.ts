import type { BrandAdministration } from './catalogs'

export interface TopPaidBrand {
  name: string
  administration: BrandAdministration
  installations: number
}
