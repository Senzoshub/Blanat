#!/usr/bin/env node

/**
 * Morocco Deals - Health Check Script
 * Validates environment, configuration, and project structure
 */

import { readFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = resolve(__dirname, '..');

// ANSI color codes
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

const log = {
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  warn: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  info: (msg) => console.log(`${colors.cyan}ℹ${colors.reset} ${msg}`),
  section: (msg) => console.log(`\n${colors.blue}▶${colors.reset} ${msg}`),
};

let hasErrors = false;
let hasWarnings = false;

// ============================================================================
// 1. CHECK NODE VERSION
// ============================================================================
function checkNodeVersion() {
  log.section('Checking Node.js version...');
  
  const nodeVersion = process.version;
  const major = parseInt(nodeVersion.slice(1).split('.')[0], 10);
  const minor = parseInt(nodeVersion.slice(1).split('.')[1], 10);
  
  if (major < 18 || (major === 18 && minor < 17)) {
    log.error(`Node.js version ${nodeVersion} is too old. Required: >= 18.17.0`);
    hasErrors = true;
  } else {
    log.success(`Node.js ${nodeVersion} (meets requirement >= 18.17.0)`);
  }
}

// ============================================================================
// 2. CHECK ENVIRONMENT FILES
// ============================================================================
function checkEnvFiles() {
  log.section('Checking environment files...');
  
  const envPath = resolve(PROJECT_ROOT, '.env');
  const envLocalPath = resolve(PROJECT_ROOT, '.env.local');
  
  const requiredKeys = [
    'DATABASE_URL',
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  ];
  
  const optionalKeys = [
    'MEILISEARCH_HOST',
    'MEILISEARCH_KEY',
    'UPSTASH_REDIS_REST_URL',
    'UPSTASH_REDIS_REST_TOKEN',
    'NEXT_PUBLIC_TURNSTILE_SITE_KEY',
    'TURNSTILE_SECRET_KEY',
    'RESEND_API_KEY',
  ];
  
  // Check .env
  if (existsSync(envPath)) {
    log.success('.env file exists');
  } else {
    log.warn('.env file not found (optional)');
    hasWarnings = true;
  }
  
  // Check .env.local
  if (!existsSync(envLocalPath)) {
    log.error('.env.local file not found');
    log.info('  Create it with: cp .env.example .env.local');
    hasErrors = true;
    return;
  }
  
  log.success('.env.local file exists');
  
  // Parse .env.local
  const envContent = readFileSync(envLocalPath, 'utf-8');
  const envVars = {};
  
  envContent.split('\n').forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...valueParts] = trimmed.split('=');
      if (key) {
        envVars[key.trim()] = valueParts.join('=').trim();
      }
    }
  });
  
  // Check required keys
  requiredKeys.forEach((key) => {
    const value = envVars[key];
    if (!value || value === '' || value.startsWith('your-') || value.startsWith('postgres://')) {
      log.error(`  Missing or placeholder value for ${key}`);
      hasErrors = true;
    } else {
      log.success(`  ${key} is set`);
    }
  });
  
  // Check optional keys
  let missingOptional = 0;
  optionalKeys.forEach((key) => {
    const value = envVars[key];
    if (!value || value === '' || value.startsWith('your-')) {
      missingOptional++;
    }
  });
  
  if (missingOptional > 0) {
    log.warn(`  ${missingOptional} optional keys are missing (Meilisearch, Redis, Turnstile, Resend)`);
    hasWarnings = true;
  }
}

// ============================================================================
// 3. CHECK STRAY PACKAGE FILES
// ============================================================================
function checkStrayPackageFiles() {
  log.section('Checking for stray package files...');
  
  const parentDir = resolve(PROJECT_ROOT, '..');
  const parentPackageLock = resolve(parentDir, 'package-lock.json');
  const parentNodeModules = resolve(parentDir, 'node_modules');
  
  if (existsSync(parentPackageLock)) {
    log.warn('Found package-lock.json in parent directory');
    log.info(`  Location: ${parentPackageLock}`);
    hasWarnings = true;
  } else {
    log.success('No stray package-lock.json in parent directory');
  }
  
  if (existsSync(parentNodeModules)) {
    log.warn('Found node_modules in parent directory');
    log.info(`  Location: ${parentNodeModules}`);
    hasWarnings = true;
  } else {
    log.success('No stray node_modules in parent directory');
  }
  
  // Check project node_modules
  const projectNodeModules = resolve(PROJECT_ROOT, 'node_modules');
  if (!existsSync(projectNodeModules)) {
    log.error('node_modules not found in project root');
    log.info('  Run: npm install');
    hasErrors = true;
  } else {
    log.success('node_modules exists in project root');
  }
}

// ============================================================================
// 4. CHECK TYPESCRIPT CONFIGURATION
// ============================================================================
function checkTypeScriptConfig() {
  log.section('Checking TypeScript configuration...');
  
  const tsconfigPath = resolve(PROJECT_ROOT, 'tsconfig.json');
  
  if (!existsSync(tsconfigPath)) {
    log.error('tsconfig.json not found');
    hasErrors = true;
    return;
  }
  
  try {
    const tsconfig = JSON.parse(readFileSync(tsconfigPath, 'utf-8'));
    
    // Check baseUrl
    if (tsconfig.compilerOptions?.baseUrl === '.') {
      log.success('baseUrl is set to "."');
    } else {
      log.error('baseUrl should be set to "."');
      hasErrors = true;
    }
    
    // Check paths
    if (tsconfig.compilerOptions?.paths?.['@/*']?.[0] === './*') {
      log.success('Path alias "@/*" is configured correctly');
    } else {
      log.error('Path alias "@/*" should map to ["./*"]');
      hasErrors = true;
    }
    
  } catch (err) {
    log.error(`Failed to parse tsconfig.json: ${err.message}`);
    hasErrors = true;
  }
}

// ============================================================================
// 5. CHECK NEXT.JS CONFIGURATION
// ============================================================================
function checkNextConfig() {
  log.section('Checking Next.js configuration...');
  
  const nextConfigPath = resolve(PROJECT_ROOT, 'next.config.ts');
  
  if (!existsSync(nextConfigPath)) {
    log.warn('next.config.ts not found (using defaults)');
    hasWarnings = true;
  } else {
    log.success('next.config.ts exists');
  }
}

// ============================================================================
// 6. CHECK PACKAGE.JSON
// ============================================================================
function checkPackageJson() {
  log.section('Checking package.json...');
  
  const packagePath = resolve(PROJECT_ROOT, 'package.json');
  
  if (!existsSync(packagePath)) {
    log.error('package.json not found');
    hasErrors = true;
    return;
  }
  
  try {
    const pkg = JSON.parse(readFileSync(packagePath, 'utf-8'));
    
    // Check required dependencies
    const requiredDeps = ['next', 'react', 'react-dom'];
    requiredDeps.forEach((dep) => {
      if (pkg.dependencies?.[dep]) {
        log.success(`  ${dep} is installed`);
      } else {
        log.error(`  ${dep} is missing`);
        hasErrors = true;
      }
    });
    
    // Check scripts
    const requiredScripts = ['dev', 'build', 'start'];
    requiredScripts.forEach((script) => {
      if (pkg.scripts?.[script]) {
        log.success(`  Script "${script}" exists`);
      } else {
        log.error(`  Script "${script}" is missing`);
        hasErrors = true;
      }
    });
    
  } catch (err) {
    log.error(`Failed to parse package.json: ${err.message}`);
    hasErrors = true;
  }
}

// ============================================================================
// MAIN
// ============================================================================
async function main() {
  console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║         🏥  Morocco Deals - Health Check                     ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
`);
  
  checkNodeVersion();
  checkEnvFiles();
  checkStrayPackageFiles();
  checkTypeScriptConfig();
  checkNextConfig();
  checkPackageJson();
  
  // Summary
  console.log(`
╔═══════════════════════════════════════════════════════════════╗
║  SUMMARY                                                      ║
╚═══════════════════════════════════════════════════════════════╝
`);
  
  if (hasErrors) {
    log.error('Health check FAILED - please fix errors above');
    process.exit(1);
  } else if (hasWarnings) {
    log.warn('Health check PASSED with warnings');
    process.exit(0);
  } else {
    log.success('Health check PASSED - all systems go! 🚀');
    process.exit(0);
  }
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});

