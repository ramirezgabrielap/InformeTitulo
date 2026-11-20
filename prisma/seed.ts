// Semilla de la base: carga datos SIMULADOS para desarrollo y pruebas.
// Nunca usar datos reales de Cencosud.
// Se ejecuta con: npm run db:semilla
import { crearClientePrisma } from '../server/utils/baseDatos'

async function main() {
  const prisma = await crearClientePrisma()
  try {
    // Aquí se agregarán los datos simulados (marcas, productos, especialistas, cargas...).
    console.log('Semilla: todavía no hay datos simulados que cargar.')
  } finally {
    await prisma.$disconnect()
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
