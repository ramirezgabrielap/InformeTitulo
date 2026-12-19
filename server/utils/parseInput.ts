import { createError } from 'h3'
import type { z } from 'zod'

export function parseInput<Schema extends z.ZodType>(schema: Schema, input: unknown): z.output<Schema> {
  const result = schema.safeParse(input)
  if (result.success) return result.data

  const fields = result.error.issues.map(issue => ({ field: issue.path.join('.'), message: issue.message }))
  const message = fields[0]?.message ?? 'Datos no válidos.'
  throw createError({ status: 400, message, data: { message, fields } })
}
