import { z } from 'zod'
import { formatPersonName } from '../utils/formatPersonName'

const nameSchema = z.string().trim().min(1, 'Ingresa el nombre.').transform(formatPersonName)

const emailSchema = z.string()
  .trim()
  .toLowerCase()
  .min(1, 'Ingresa el correo.')
  .pipe(z.email('Ingresa un correo válido.'))

export const passwordSchema = z.string()
  .min(8, 'Debe tener al menos 8 caracteres.')
  .regex(/[a-zA-Z]/, 'Debe tener al menos una letra.')
  .regex(/\d/, 'Debe tener al menos un número.')

const passwordConfirmationSchema = z.string().min(1, 'Repite la contraseña.')

const PASSWORDS_DO_NOT_MATCH = { message: 'Las contraseñas no coinciden.', path: ['passwordConfirmation'] }

export const createUserSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  passwordConfirmation: passwordConfirmationSchema
}).refine(user => user.password === user.passwordConfirmation, PASSWORDS_DO_NOT_MATCH)

export const updateUserSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema.optional(),
  passwordConfirmation: passwordConfirmationSchema.optional()
}).refine(user => user.password === user.passwordConfirmation, PASSWORDS_DO_NOT_MATCH)

export type CreateUserInput = z.infer<typeof createUserSchema>
export type UpdateUserInput = z.infer<typeof updateUserSchema>
