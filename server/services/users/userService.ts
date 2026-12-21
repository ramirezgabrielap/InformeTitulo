import type { CreateUserInput, UpdateUserInput } from '../../../shared/schemas/userSchema'
import { countUploadsByUser } from '../../repositories/dataUploadRepository'
import {
  countAdmins, deleteUserById, findUserByEmail, findUserById, insertUser, listUsers, updateUserById
} from '../../repositories/userRepository'
import { passwordHasher } from '../../utils/passwordHasher'
import { compareSpanish } from '../compareSpanish'
import { ServiceError } from '../serviceError'

export async function getUsers() {
  const users = await listUsers()
  return users.sort((a, b) => compareSpanish(a.name, b.name))
}

export async function createUser({ name, email, password }: CreateUserInput) {
  await ensureEmailIsFree(email)
  return insertUser({ name, email, passwordHash: await passwordHasher.make(password) })
}

export async function createFirstAdmin({ name, email, password }: CreateUserInput) {
  if (await countAdmins() > 0) throw new ServiceError('adminExists', 'Ya existe un administrador.')
  await ensureEmailIsFree(email)
  return insertUser({ name, email, passwordHash: await passwordHasher.make(password) }, true)
}

export async function updateUser(id: number, { name, email, password }: UpdateUserInput) {
  await ensureUserIsEditable(id)
  await ensureEmailIsFree(email, id)
  const passwordHash = password ? await passwordHasher.make(password) : undefined
  return updateUserById(id, { name, email, passwordHash })
}

export async function deleteUser(id: number) {
  await ensureUserIsEditable(id)
  if (await countUploadsByUser(id) > 0) {
    throw new ServiceError('hasUploads', 'El usuario tiene cargas a su nombre y no se puede eliminar.')
  }
  await deleteUserById(id)
}

async function ensureUserIsEditable(id: number) {
  const user = await findUserById(id)
  if (!user) throw new ServiceError('notFound', 'El usuario no existe.')
  if (user.isAdmin) throw new ServiceError('protected', 'Un administrador no se puede editar ni eliminar.')
}

async function ensureEmailIsFree(email: string, ownerId?: number) {
  const user = await findUserByEmail(email)
  if (user && user.id !== ownerId) throw new ServiceError('emailInUse', 'Ya existe un usuario con ese correo.')
}
