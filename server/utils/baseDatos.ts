import { mkdirSync } from 'node:fs'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import { PrismaClient } from '../generated/prisma/client'
import { URL_BASE_DATOS } from './urlBaseDatos'

/** Crea el cliente de Prisma y configura SQLite: modo WAL y claves foráneas activas. */
export async function crearClientePrisma(url: string = URL_BASE_DATOS): Promise<PrismaClient> {
  if (url.startsWith('file:./data/')) mkdirSync('data', { recursive: true })

  const cliente = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) })
  await cliente.$queryRawUnsafe('PRAGMA journal_mode = WAL')
  await cliente.$queryRawUnsafe('PRAGMA foreign_keys = ON')
  return cliente
}
