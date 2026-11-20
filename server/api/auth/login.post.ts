import { loginSchema } from '../../../shared/schemas/loginSchema'
import { authenticate } from '../../services/auth/authService'

export default defineEventHandler(async (event) => {
  const credentials = await readValidatedBody(event, loginSchema.parse)
  const user = await authenticate(credentials)
  if (!user) throw createError({ status: 401, message: 'Correo o contraseña incorrectos.' })

  await replaceUserSession(event, { user })
  return user
})
