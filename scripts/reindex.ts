#!/usr/bin/env tsx

/**
 * Reindex all deals in Meilisearch
 * 
 * Usage:
 *   npm run reindex
 *   or
 *   npx tsx scripts/reindex.ts
 */

import { initializeMeilisearch } from '../lib/meilisearch/client'
import { indexAllDeals, clearIndex, getIndexStats } from '../lib/meilisearch/sync'

async function main() {
  console.log('🔍 Starting Meilisearch reindex...\n')

  try {
    // 1. Initialize index with settings
    console.log('1️⃣ Initializing Meilisearch index...')
    await initializeMeilisearch()
    console.log('✅ Index initialized\n')

    // 2. Clear existing documents
    console.log('2️⃣ Clearing existing documents...')
    await clearIndex()
    console.log('✅ Index cleared\n')

    // 3. Index all deals
    console.log('3️⃣ Indexing all deals...')
    const count = await indexAllDeals()
    console.log(`✅ Indexed ${count} deals\n`)

    // 4. Wait a bit for indexing to complete
    console.log('⏳ Waiting for indexing to complete...')
    await new Promise(resolve => setTimeout(resolve, 2000))

    // 5. Show stats
    console.log('4️⃣ Index statistics:')
    const stats = await getIndexStats()
    if (stats) {
      console.log(`   • Documents: ${stats.numberOfDocuments}`)
      console.log(`   • Indexing: ${stats.isIndexing}`)
    }

    console.log('\n✨ Reindex complete!')
    process.exit(0)
  } catch (error) {
    console.error('\n❌ Reindex failed:', error)
    process.exit(1)
  }
}

main()

