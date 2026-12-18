const PUBLIC_API_PATHS = ['/api/auth/login']

export default defineEventHandler(async (event) => {
  const { pathname } = getRequestURL(event)
  const isProtectedApi = pathname.startsWith('/api/')
    && !pathname.startsWith('/api/_auth/')
    && !PUBLIC_API_PATHS.includes(pathname)

  if (!isProtectedApi) return
  if (!getCookie(event, useRuntimeConfig().session.name)) throw createError({ status: 401, message: 'Unauthorized' })
  await requireUserSession(event)
})
