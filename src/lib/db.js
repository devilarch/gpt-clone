import { neonConfig } from '@neondatabase/serverless'
import { PrismaNeon } from '@prisma/adapter-neon'
import { PrismaClient } from '@prisma/client'
import ws from 'ws'

// Set up WebSocket constructor for Node.js environments (Next.js server-side)
if (typeof window === 'undefined') {
  neonConfig.webSocketConstructor = ws
}

function createPrismaClient() {
  // Use bracket notation to prevent Turbopack from statically replacing the env var
  const dbUrl = process.env['DATABASE_URL']

  console.log('[db] createPrismaClient called, DATABASE_URL:', dbUrl ? `SET (${dbUrl.substring(0, 30)}...)` : 'UNSET')

  if (!dbUrl) {
    throw new Error(
      'DATABASE_URL is not set. Make sure .env.local or .env exists in the project root ' +
      'with DATABASE_URL="postgresql://..."'
    )
  }

  // Prisma 7: PrismaNeon is a factory that creates the Pool internally.
  // Pass the connection config directly, NOT a Pool instance.
  const adapter = new PrismaNeon({ connectionString: dbUrl })
  return new PrismaClient({ adapter })
}

// In development, reuse the Prisma client across HMR reloads.
// In production, create a fresh one each time (serverless-friendly).
const globalForPrisma = globalThis

export function getPrisma() {
  if (process.env['NODE_ENV'] === 'production') {
    return createPrismaClient()
  }

  // Check if the cached client is stale — recreate it if the URL has changed
  // (e.g. env vars became available after the first load attempt failed).
  const currentUrl = process.env['DATABASE_URL']
  if (globalForPrisma.cachedPrisma && globalForPrisma._cachedDbUrl !== currentUrl) {
    console.log('[db] Cached Prisma client is stale, recreating...')
    globalForPrisma.cachedPrisma = null
  }

  if (!globalForPrisma.cachedPrisma) {
    console.log('[db] Creating new Prisma client...')
    globalForPrisma.cachedPrisma = createPrismaClient()
    globalForPrisma._cachedDbUrl = currentUrl
  } else {
    console.log('[db] Reusing cached Prisma client')
  }

  return globalForPrisma.cachedPrisma
}
