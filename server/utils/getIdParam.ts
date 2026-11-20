import type { H3Event } from 'h3'

export function getIdParam(event: H3Event): number {
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) throw createError({ status: 400, message: 'Identificador no válido.' })
  return id
}
