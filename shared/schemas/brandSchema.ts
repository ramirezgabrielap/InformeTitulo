import { z } from 'zod'

export const brandSchema = z.object({
  name: z.string().trim().min(1, 'Ingresa el nombre.'),
  administration: z.enum(['LICENSING', 'EXTERNAL'], 'Elige la administración.'),
  specialistId: z.number().int().positive().nullable().default(null)
})

export type BrandInput = z.infer<typeof brandSchema>
