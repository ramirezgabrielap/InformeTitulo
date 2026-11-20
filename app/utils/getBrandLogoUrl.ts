export function getBrandLogoUrl(brand: { id: number, logo: string | null }, version: number) {
  return brand.logo ? `/api/catalogs/brands/${brand.id}/logo?v=${version}` : null
}
