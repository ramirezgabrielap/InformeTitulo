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
