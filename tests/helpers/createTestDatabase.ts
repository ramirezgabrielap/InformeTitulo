import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createPrismaClient } from '../../server/utils/database'

const MIGRATIONS_PATH = 'prisma/migrations'

export async function createTestDatabase() {
  const prisma = await createPrismaClient(':memory:')

  const migrationFolders = readdirSync(MIGRATIONS_PATH, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
    .sort()

  for (const folder of migrationFolders) {
    const sql = readFileSync(join(MIGRATIONS_PATH, folder, 'migration.sql'), 'utf8')
    const statements = sql.split(';').map(statement => statement.trim()).filter(Boolean)
    for (const statement of statements) await prisma.$executeRawUnsafe(statement)
  }

  return prisma
}
