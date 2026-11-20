import { z } from 'zod'
import { formatPersonName } from '../utils/formatPersonName'

export function personNameSchema(emptyMessage: string) {
  return z.string().trim().min(1, emptyMessage).transform(formatPersonName)
}

export const emailSchema = z.string()
  .trim()
  .toLowerCase()
  .min(1, 'Ingresa el correo.')
  .pipe(z.email('Ingresa un correo válido.'))
