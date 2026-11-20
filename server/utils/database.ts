import { mkdirSync } from 'node:fs'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import { PrismaClient } from '../generated/prisma/client'
import { DATABASE_URL } from './databaseUrl'

let sharedClient: Promise<PrismaClient> | undefined

export async function createPrismaClient(url: string = DATABASE_URL): Promise<PrismaClient> {
  if (url.startsWith('file:./data/')) mkdirSync('data', { recursive: true })

  const client = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) })
  await client.$queryRawUnsafe('PRAGMA journal_mode = WAL')
  await client.$queryRawUnsafe('PRAGMA foreign_keys = ON')
  return client
}

export function getPrisma(): Promise<PrismaClient> {
  sharedClient ??= createPrismaClient()
  return sharedClient
}
