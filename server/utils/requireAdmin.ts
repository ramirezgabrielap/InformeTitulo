import type { H3Event } from 'h3'

export async function requireAdmin(event: H3Event) {
  const { user } = await requireUserSession(event)
  if (!user.isAdmin) throw createError({ status: 403, message: 'Solo un administrador puede hacer cambios.' })
}
