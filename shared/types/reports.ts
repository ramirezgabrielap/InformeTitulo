import type { BrandAdministration } from './catalogs'

export interface TopPaidBrand {
  name: string
  administration: BrandAdministration | null
  installations: number
}

export interface TopPaidProduct {
  name: string
  brand: string
  installations: number
}

export interface ProductChange {
  name: string
  brand: string
  previous: number
  current: number
}

export interface ProductChangeGroup {
  rows: ProductChange[]
  total: number
}

export interface SpecialistLoad {
  name: string
  lastName: string
  email: string
  brands: number
  paidInstallations: number
}
