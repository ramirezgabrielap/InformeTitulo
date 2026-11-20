import { defineConfig } from 'prisma/config'
import { URL_BASE_DATOS } from './server/utils/urlBaseDatos'

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts'
  },
  datasource: {
    url: URL_BASE_DATOS
  }
})
