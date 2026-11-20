// Nunca usar datos reales de Cencosud.
import { createPrismaClient } from '../server/utils/database'

async function main() {
  const prisma = await createPrismaClient()
  try {
    console.log('Sin semilla: la base parte vacía y los datos de prueba se crean en las pruebas.')
  } finally {
    await prisma.$disconnect()
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
