export default defineEventHandler(() => {
  throw createError({ status: 404, message: 'La ruta no existe.' })
})
