// Nunca usar datos reales de Cencosud.
import { createPrismaClient } from '../server/utils/database'

async function main() {
  const prisma = await createPrismaClient()
  try {
    console.log('Semilla: todavía no hay datos simulados que cargar.')
  } finally {
    await prisma.$disconnect()
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
