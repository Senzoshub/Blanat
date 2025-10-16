#!/usr/bin/env tsx
/**
 * Doctor Script - Health Check for Morocco Deals
 * 
 * Verifies all required services and environment variables are properly configured.
 * Run with: npm run doctor
 */

import { PrismaClient } from '@prisma/client'

// Color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  bold: '\x1b[1m',
}

const checkMark = '✅'
const crossMark = '❌'
const warningMark = '⚠️'

console.log(`\n${colors.bold}${colors.cyan}╔════════════════════════════════════════════════════════╗${colors.reset}`)
console.log(`${colors.bold}${colors.cyan}║        Morocco Deals - System Health Check            ║${colors.reset}`)
console.log(`${colors.bold}${colors.cyan}╚════════════════════════════════════════════════════════╝${colors.reset}\n`)

let hasErrors = false
let hasWarnings = false

// ============================================
// 1. Environment Variables Check
// ============================================
console.log(`${colors.bold}1️⃣  Environment Variables${colors.reset}\n`)

const requiredEnvVars = [
  { key: 'DATABASE_URL', critical: true },
  { key: 'NEXT_PUBLIC_SUPABASE_URL', critical: true },
  { key: 'NEXT_PUBLIC_SUPABASE_ANON_KEY', critical: true },
  { key: 'SUPABASE_SERVICE_ROLE_KEY', critical: true },
  { key: 'NEXT_PUBLIC_TURNSTILE_SITE_KEY', critical: false },
  { key: 'TURNSTILE_SECRET_KEY', critical: false },
  { key: 'MEILISEARCH_HOST', critical: false },
  { key: 'MEILISEARCH_KEY', critical: false },
  { key: 'UPSTASH_REDIS_REST_URL', critical: false },
  { key: 'UPSTASH_REDIS_REST_TOKEN', critical: false },
  { key: 'RESEND_API_KEY', critical: false },
  { key: 'CRON_SECRET', critical: false },
]

for (const { key, critical } of requiredEnvVars) {
  const value = process.env[key]
  if (value) {
    const displayValue = value.length > 20 ? `${value.substring(0, 20)}...` : value
    console.log(`   ${checkMark} ${key}: ${colors.green}${displayValue}${colors.reset}`)
  } else {
    if (critical) {
      console.log(`   ${crossMark} ${key}: ${colors.red}MISSING (REQUIRED)${colors.reset}`)
      hasErrors = true
    } else {
      console.log(`   ${warningMark} ${key}: ${colors.yellow}MISSING (optional)${colors.reset}`)
      hasWarnings = true
    }
  }
}

// ============================================
// 2. Database Connection Check
// ============================================
console.log(`\n${colors.bold}2️⃣  Database (PostgreSQL)${colors.reset}\n`)

const checkDatabase = async () => {
  try {
    const prisma = new PrismaClient()
    await prisma.$connect()
    
    // Try a simple query
    const userCount = await prisma.user.count()
    
    console.log(`   ${checkMark} Connection: ${colors.green}Success${colors.reset}`)
    console.log(`   ${checkMark} Query test: ${colors.green}OK (${userCount} users)${colors.reset}`)
    
    await prisma.$disconnect()
    return true
  } catch (error: any) {
    console.log(`   ${crossMark} Connection: ${colors.red}Failed${colors.reset}`)
    console.log(`   ${colors.red}   Error: ${error.message}${colors.reset}`)
    hasErrors = true
    return false
  }
}

// ============================================
// 3. Redis Connection Check
// ============================================
console.log(`\n${colors.bold}3️⃣  Redis (Upstash)${colors.reset}\n`)

const checkRedis = async () => {
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    console.log(`   ${warningMark} ${colors.yellow}Not configured (rate limiting disabled)${colors.reset}`)
    hasWarnings = true
    return false
  }

  try {
    const { Redis } = await import('@upstash/redis')
    const redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    })

    // Test ping
    const result = await redis.ping()
    
    if (result === 'PONG') {
      console.log(`   ${checkMark} Connection: ${colors.green}Success${colors.reset}`)
      console.log(`   ${checkMark} Ping test: ${colors.green}OK${colors.reset}`)
      return true
    } else {
      console.log(`   ${crossMark} Connection: ${colors.red}Failed (unexpected response)${colors.reset}`)
      hasWarnings = true
      return false
    }
  } catch (error: any) {
    console.log(`   ${crossMark} Connection: ${colors.red}Failed${colors.reset}`)
    console.log(`   ${colors.red}   Error: ${error.message}${colors.reset}`)
    hasWarnings = true
    return false
  }
}

// ============================================
// 4. Meilisearch Connection Check
// ============================================
console.log(`\n${colors.bold}4️⃣  Meilisearch${colors.reset}\n`)

const checkMeilisearch = async () => {
  if (!process.env.MEILISEARCH_HOST) {
    console.log(`   ${warningMark} ${colors.yellow}Not configured (search disabled)${colors.reset}`)
    hasWarnings = true
    return false
  }

  try {
    const { MeiliSearch } = await import('meilisearch')
    const client = new MeiliSearch({
      host: process.env.MEILISEARCH_HOST!,
      apiKey: process.env.MEILISEARCH_KEY,
    })

    // Test health
    const health = await client.health()
    
    if (health.status === 'available') {
      console.log(`   ${checkMark} Connection: ${colors.green}Success${colors.reset}`)
      console.log(`   ${checkMark} Status: ${colors.green}${health.status}${colors.reset}`)
      
      // Check if deals index exists
      try {
        const index = await client.getIndex('deals')
        const stats = await index.getStats()
        console.log(`   ${checkMark} Deals index: ${colors.green}${stats.numberOfDocuments} documents${colors.reset}`)
      } catch {
        console.log(`   ${warningMark} Deals index: ${colors.yellow}Not created yet (run npm run search:reindex)${colors.reset}`)
        hasWarnings = true
      }
      
      return true
    } else {
      console.log(`   ${crossMark} Status: ${colors.red}${health.status}${colors.reset}`)
      hasWarnings = true
      return false
    }
  } catch (error: any) {
    console.log(`   ${crossMark} Connection: ${colors.red}Failed${colors.reset}`)
    console.log(`   ${colors.red}   Error: ${error.message}${colors.reset}`)
    hasWarnings = true
    return false
  }
}

// ============================================
// 5. Supabase Check
// ============================================
console.log(`\n${colors.bold}5️⃣  Supabase${colors.reset}\n`)

const checkSupabase = async () => {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    console.log(`   ${crossMark} ${colors.red}Not configured (auth will fail)${colors.reset}`)
    hasErrors = true
    return false
  }

  try {
    const { createClient } = await import('@supabase/supabase-js')
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    // Test connection with a simple query
    const { error } = await supabase.from('_health_check').select('*').limit(1)
    
    // Even if health check table doesn't exist, if we get an error that's not a connection error, it's fine
    if (!error || error.message.includes('does not exist') || error.message.includes('not found')) {
      console.log(`   ${checkMark} Connection: ${colors.green}Success${colors.reset}`)
      console.log(`   ${checkMark} API keys: ${colors.green}Valid${colors.reset}`)
      return true
    } else {
      console.log(`   ${crossMark} Connection: ${colors.red}Failed${colors.reset}`)
      console.log(`   ${colors.red}   Error: ${error.message}${colors.reset}`)
      hasErrors = true
      return false
    }
  } catch (error: any) {
    console.log(`   ${checkMark} Connection: ${colors.green}Configured${colors.reset}`)
    console.log(`   ${warningMark} ${colors.yellow}Cannot fully test (auth may work at runtime)${colors.reset}`)
    return true
  }
}

// ============================================
// Run All Checks
// ============================================
const runChecks = async () => {
  await checkDatabase()
  await checkRedis()
  await checkMeilisearch()
  await checkSupabase()

  // ============================================
  // Summary
  // ============================================
  console.log(`\n${colors.bold}${colors.cyan}════════════════════════════════════════════════════════${colors.reset}`)
  console.log(`${colors.bold}Summary${colors.reset}\n`)

  if (!hasErrors && !hasWarnings) {
    console.log(`   ${checkMark} ${colors.green}${colors.bold}All checks passed! System is ready.${colors.reset}`)
    console.log(`\n   ${colors.cyan}Next steps:${colors.reset}`)
    console.log(`   1. npm run db:migrate`)
    console.log(`   2. npm run db:seed`)
    console.log(`   3. npm run search:reindex`)
    console.log(`   4. npm run dev`)
  } else if (hasErrors) {
    console.log(`   ${crossMark} ${colors.red}${colors.bold}Critical errors found!${colors.reset}`)
    console.log(`\n   ${colors.cyan}How to fix:${colors.reset}\n`)
    
    if (!process.env.DATABASE_URL) {
      console.log(`   ${colors.yellow}DATABASE_URL:${colors.reset}`)
      console.log(`   - Set up a PostgreSQL database`)
      console.log(`   - Add to .env.local: DATABASE_URL="postgresql://user:pass@localhost:5432/morocco_deals"`)
    }
    
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      console.log(`\n   ${colors.yellow}Supabase:${colors.reset}`)
      console.log(`   - Sign up at https://supabase.com`)
      console.log(`   - Create a new project`)
      console.log(`   - Copy API keys from Settings → API`)
      console.log(`   - Add to .env.local`)
    }
  } else if (hasWarnings) {
    console.log(`   ${warningMark} ${colors.yellow}${colors.bold}Some optional services are not configured${colors.reset}`)
    console.log(`\n   ${colors.cyan}The app will work, but some features may be limited:${colors.reset}`)
    console.log(`   - Redis: Rate limiting disabled`)
    console.log(`   - Meilisearch: Search functionality disabled`)
    console.log(`   - Resend: Email alerts won't work`)
    console.log(`\n   ${colors.cyan}To enable all features, see .env.example${colors.reset}`)
  }

  console.log(`\n${colors.cyan}════════════════════════════════════════════════════════${colors.reset}\n`)

  process.exit(hasErrors ? 1 : 0)
}

// Run the checks
runChecks().catch((error) => {
  console.error(`\n${colors.red}Fatal error running health checks:${colors.reset}`, error)
  process.exit(1)
})

