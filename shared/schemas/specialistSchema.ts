import { z } from 'zod'
import { emailSchema, personNameSchema } from './personFields'

export const specialistSchema = z.object({
  name: personNameSchema('Ingresa el nombre.'),
  lastName: personNameSchema('Ingresa el apellido.'),
  email: emailSchema,
  brandIds: z.array(z.number().int().positive()).default([]).transform(ids => [...new Set(ids)])
})

export type SpecialistInput = z.infer<typeof specialistSchema>
