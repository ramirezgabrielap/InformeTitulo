import type { CreateUserInput, UpdateUserInput } from '../../../shared/schemas/userSchema'
import {
  deleteUserById, findUserByEmail, findUserById, insertUser, listUsers, updateUserById
} from '../../repositories/userRepository'
import { passwordHasher } from '../../utils/passwordHasher'

export type UserErrorReason = 'notFound' | 'protected' | 'emailInUse'

export class UserError extends Error {
  constructor(readonly reason: UserErrorReason, message: string) {
    super(message)
  }
}

export async function getUsers() {
  const users = await listUsers()
  return users.sort((a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }))
}

export async function createUser({ name, email, password }: CreateUserInput) {
  await ensureEmailIsFree(email)
  return insertUser({ name, email, passwordHash: await passwordHasher.make(password) })
}

export async function updateUser(id: number, { name, email, password }: UpdateUserInput) {
  await ensureUserIsEditable(id)
  await ensureEmailIsFree(email, id)
  const passwordHash = password ? await passwordHasher.make(password) : undefined
  return updateUserById(id, { name, email, passwordHash })
}

export async function deleteUser(id: number) {
  await ensureUserIsEditable(id)
  await deleteUserById(id)
}

async function ensureUserIsEditable(id: number) {
  const user = await findUserById(id)
  if (!user) throw new UserError('notFound', 'El usuario no existe.')
  if (user.isAdmin) throw new UserError('protected', 'Un administrador no se puede editar ni eliminar.')
}

async function ensureEmailIsFree(email: string, ownerId?: number) {
  const user = await findUserByEmail(email)
  if (user && user.id !== ownerId) throw new UserError('emailInUse', 'Ya existe un usuario con ese correo.')
}
