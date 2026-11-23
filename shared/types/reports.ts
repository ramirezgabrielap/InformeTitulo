import type { BrandAdministration } from './catalogs'

export interface TopPaidBrand {
  name: string
  administration: BrandAdministration | null
  installations: number
}

export interface SpecialistLoad {
  name: string
  lastName: string
  email: string
  brands: number
  paidInstallations: number
}
