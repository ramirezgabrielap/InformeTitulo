import { getPrisma } from '../utils/database'

export async function findUserByEmail(email: string) {
  const prisma = await getPrisma()
  return prisma.user.findUnique({ where: { email } })
}
