import type { PaymentType, ProductAuthorization } from '#shared/types/catalogs'

export const PAYMENT_TYPE_LABELS: Record<PaymentType, string> = {
  FREE: 'Free',
  FREEMIUM: 'Freemium',
  PAID: 'Pago',
  INCLUDED: 'Incluido'
}

export const AUTHORIZATION_LABELS: Record<ProductAuthorization, string> = {
  AUTHORIZED: 'Autorizado',
  UNAUTHORIZED: 'No autorizado'
}

export function toOptions<T extends string>(labels: Record<T, string>) {
  return (Object.entries(labels) as [T, string][]).map(([value, label]) => ({ value, label }))
}
