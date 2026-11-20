import { z } from 'zod'

export const PAYMENT_TYPES = ['FREE', 'FREEMIUM', 'PAID', 'INCLUDED'] as const
export const AUTHORIZATIONS = ['AUTHORIZED', 'UNAUTHORIZED'] as const
export const PAGE_SIZES = [25, 50, 100] as const

export const productSchema = z.object({
  name: z.string().trim().min(1, 'Ingresa el nombre.'),
  brandId: z.number('Elige la marca.').int().positive('Elige la marca.'),
  paymentType: z.enum(PAYMENT_TYPES, 'Elige el tipo de pago.'),
  authorization: z.enum(AUTHORIZATIONS, 'Elige la autorización.')
})

export const productListQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().pipe(z.union(PAGE_SIZES.map(size => z.literal(size)))).default(25),
  search: z.string().trim().default(''),
  brandId: z.coerce.number().int().positive().optional(),
  paymentType: z.enum(PAYMENT_TYPES).optional(),
  authorization: z.enum(AUTHORIZATIONS).optional(),
  classification: z.enum(['classified', 'pending']).optional(),
  isDescending: z.stringbool().default(false)
})

export type ProductInput = z.infer<typeof productSchema>
export type ProductListQuery = z.infer<typeof productListQuerySchema>
