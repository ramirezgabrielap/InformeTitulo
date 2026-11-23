export interface BrandOption {
  id: number
  name: string
}

export interface SpecialistRow {
  id: number
  name: string
  lastName: string
  email: string
  brands: BrandOption[]
}

export type BrandAdministration = 'LICENSING' | 'EXTERNAL'

export interface BrandRow {
  id: number
  name: string
  administration: BrandAdministration | null
  logo: string | null
  specialist: { id: number, name: string, lastName: string } | null
  productCount: number
  isFree: boolean
}

export interface LogoChange {
  file: File | null
  isRemoved: boolean
}

export type PaymentType = 'FREE' | 'FREEMIUM' | 'PAID' | 'INCLUDED'
export type ProductAuthorization = 'AUTHORIZED' | 'UNAUTHORIZED'

export interface ProductRow {
  id: number
  name: string
  paymentType: PaymentType | null
  authorization: ProductAuthorization | null
  installations: number
  brand: BrandOption
}
