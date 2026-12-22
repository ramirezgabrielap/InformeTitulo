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

export interface UnassignedLoad {
  licensingBrands: number
  externalBrands: number
  pendingBrands: number
  licensingPaidInstallations: number
  externalPaidInstallations: number
  pendingPaidInstallations: number
}

export interface SpecialistLoad {
  name: string
  lastName: string
  email: string
  brands: number
  paidInstallations: number
}

export interface CommitteeMetric {
  current: number
  previous: number | null
}

export interface CommitteeBrandRow {
  name: string
  unauthorizedProducts: number
  installations: number
  share: number
  previous: number | null
}

export interface CommitteeProductRow {
  name: string
  brand: string
  installations: number
  share: number
  previous: number | null
}

export interface CommitteeNewProduct {
  name: string
  brand: string
  installations: number
}

export interface ManagementBrandsSummary {
  licensingBrands: number
  externalBrands: number
  pendingBrands: number
  installations: number
  licensingUnauthorized: number
  externalUnauthorized: number
  pendingUnauthorized: number
  unauthorized: number
}

export interface ManagementSpecialistRow extends ManagementBrandsSummary {
  name: string
}

export interface ManagementExternalBrand {
  name: string
  specialist: string | null
  installations: number
  unauthorized: number
  previous: number | null
}
