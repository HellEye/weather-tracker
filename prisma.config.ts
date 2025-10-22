import { defineConfig } from 'prisma/config'

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    seed: 'ts-node seed.ts',
  },
  experimental: {
    adapter: true,
    extensions: true,
    studio: true,
    externalTables: true,
  },
})
