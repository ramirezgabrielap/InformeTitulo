import type { LoginInput } from '../../../shared/schemas/loginSchema'
import { findUserByEmail, findUserById } from '../../repositories/userRepository'
import { passwordHasher } from '../../utils/passwordHasher'

export interface AuthenticatedUser {
  id: number
  name: string
  email: string
  isAdmin: boolean
}

export async function authenticate({ email, password }: LoginInput): Promise<AuthenticatedUser | null> {
  const user = await findUserByEmail(email)
  if (!user) return null

  const isPasswordValid = await passwordHasher.verify(user.passwordHash, password)
  if (!isPasswordValid) return null

  return { id: user.id, name: user.name, email: user.email, isAdmin: user.isAdmin }
}

export async function isExistingUser(id: number) {
  return await findUserById(id) !== null
}
