import { PrismaClient } from '@prisma/client'
import { createDealSyncExtension } from './hooks/use-deal-sync'

const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof createPrismaClient> | undefined
}

const createPrismaClient = () => {
  const client = new PrismaClient()
  
  // Add Meilisearch sync extension if configured
  if (process.env.MEILISEARCH_HOST) {
    return client.$extends(createDealSyncExtension())
  }
  
  return client
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

