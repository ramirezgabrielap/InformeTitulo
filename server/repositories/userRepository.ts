import { getPrisma } from '../utils/database'

const PUBLIC_USER_FIELDS = { id: true, name: true, email: true, isAdmin: true } as const

interface NewUser {
  name: string
  email: string
  passwordHash: string
}

interface UserChanges {
  name: string
  email: string
  passwordHash?: string
}

export async function findUserByEmail(email: string) {
  const prisma = await getPrisma()
  return prisma.user.findUnique({ where: { email } })
}

export async function findUserById(id: number) {
  const prisma = await getPrisma()
  return prisma.user.findUnique({ where: { id }, select: PUBLIC_USER_FIELDS })
}

export async function listUsers() {
  const prisma = await getPrisma()
  return prisma.user.findMany({ select: PUBLIC_USER_FIELDS })
}

export async function countAdmins() {
  const prisma = await getPrisma()
  return prisma.user.count({ where: { isAdmin: true } })
}

export async function insertUser(user: NewUser, isAdmin = false) {
  const prisma = await getPrisma()
  return prisma.user.create({ data: { ...user, isAdmin }, select: PUBLIC_USER_FIELDS })
}

export async function updateUserById(id: number, changes: UserChanges) {
  const prisma = await getPrisma()
  return prisma.user.update({ where: { id }, data: changes, select: PUBLIC_USER_FIELDS })
}

export async function deleteUserById(id: number) {
  const prisma = await getPrisma()
  await prisma.user.delete({ where: { id } })
}
