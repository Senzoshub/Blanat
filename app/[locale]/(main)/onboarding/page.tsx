import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CheckCircle2, XCircle, AlertTriangle, ExternalLink, FileText, Settings } from 'lucide-react'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

interface CheckResult {
  name: string
  status: 'success' | 'error' | 'warning'
  message: string
  details?: string
  instructions?: string
}

async function performHealthChecks(): Promise<CheckResult[]> {
  const results: CheckResult[] = []

  // ============================================
  // 1. Environment Variables Check
  // ============================================
  const requiredEnvVars = [
    { key: 'DATABASE_URL', critical: true },
    { key: 'NEXT_PUBLIC_SUPABASE_URL', critical: true },
    { key: 'NEXT_PUBLIC_SUPABASE_ANON_KEY', critical: true },
    { key: 'SUPABASE_SERVICE_ROLE_KEY', critical: true },
    { key: 'NEXT_PUBLIC_TURNSTILE_SITE_KEY', critical: false },
    { key: 'TURNSTILE_SECRET_KEY', critical: false },
  ]

  let missingCritical: string[] = []
  let missingOptional: string[] = []

  for (const { key, critical } of requiredEnvVars) {
    if (!process.env[key]) {
      if (critical) {
        missingCritical.push(key)
      } else {
        missingOptional.push(key)
      }
    }
  }

  if (missingCritical.length > 0) {
    results.push({
      name: 'Environment Variables',
      status: 'error',
      message: `Missing ${missingCritical.length} critical environment variable(s)`,
      details: missingCritical.join(', '),
      instructions: 'Copy .env.example to .env.local and fill in the required values. See RUN_LOCAL.md for details.',
    })
  } else if (missingOptional.length > 0) {
    results.push({
      name: 'Environment Variables',
      status: 'warning',
      message: 'All critical variables present',
      details: `Optional missing: ${missingOptional.join(', ')}`,
      instructions: 'Optional variables like Turnstile can be added later.',
    })
  } else {
    results.push({
      name: 'Environment Variables',
      status: 'success',
      message: 'All environment variables configured',
      details: 'All required and optional variables are present',
    })
  }

  // ============================================
  // 2. Database Connection Check
  // ============================================
  try {
    await prisma.$connect()
    const userCount = await prisma.user.count()
    await prisma.$disconnect()

    results.push({
      name: 'Database (PostgreSQL)',
      status: 'success',
      message: 'Database connected successfully',
      details: `${userCount} user(s) in database`,
    })
  } catch (error: any) {
    results.push({
      name: 'Database (PostgreSQL)',
      status: 'error',
      message: 'Database connection failed',
      details: error.message,
      instructions: 'Check your DATABASE_URL. Use Supabase or a local Postgres instance. Run: npm run db:migrate',
    })
  }

  // ============================================
  // 3. Supabase Storage Buckets Check
  // ============================================
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const supabase = createSupabaseClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY
      )

      const { data: buckets, error } = await supabase.storage.listBuckets()

      if (error) throw error

      const dealImagesBucket = buckets?.find(b => b.name === 'deal-images')
      const commentImagesBucket = buckets?.find(b => b.name === 'comment-images')

      const missingBuckets: string[] = []
      if (!dealImagesBucket) missingBuckets.push('deal-images')
      if (!commentImagesBucket) missingBuckets.push('comment-images')

      if (missingBuckets.length === 0) {
        results.push({
          name: 'Supabase Storage Buckets',
          status: 'success',
          message: 'All buckets exist',
          details: 'deal-images ✓, comment-images ✓',
        })
      } else {
        results.push({
          name: 'Supabase Storage Buckets',
          status: 'error',
          message: `Missing ${missingBuckets.length} bucket(s)`,
          details: missingBuckets.join(', '),
          instructions: `Create buckets in Supabase Dashboard → Storage. Make them public and add upload policies. See RUN_LOCAL.md for SQL commands.`,
        })
      }
    } catch (error: any) {
      results.push({
        name: 'Supabase Storage Buckets',
        status: 'error',
        message: 'Failed to check buckets',
        details: error.message,
        instructions: 'Check your Supabase credentials (NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)',
      })
    }
  } else {
    results.push({
      name: 'Supabase Storage Buckets',
      status: 'error',
      message: 'Supabase not configured',
      details: 'Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY',
      instructions: 'Set up a Supabase project and add credentials to .env.local',
    })
  }

  // ============================================
  // 4. Redis Check
  // ============================================
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    try {
      const { Redis } = await import('@upstash/redis')
      const redis = new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN,
      })

      const result = await redis.ping()

      if (result === 'PONG') {
        results.push({
          name: 'Redis (Upstash)',
          status: 'success',
          message: 'Redis connected',
          details: 'Ping successful',
        })
      } else {
        results.push({
          name: 'Redis (Upstash)',
          status: 'error',
          message: 'Redis ping failed',
          details: `Unexpected response: ${result}`,
          instructions: 'Check your Upstash Redis credentials',
        })
      }
    } catch (error: any) {
      results.push({
        name: 'Redis (Upstash)',
        status: 'error',
        message: 'Redis connection failed',
        details: error.message,
        instructions: 'Sign up at console.upstash.com and add credentials to .env.local',
      })
    }
  } else {
    results.push({
      name: 'Redis (Upstash)',
      status: 'warning',
      message: 'Redis not configured',
      details: 'Rate limiting and caching disabled',
      instructions: 'Optional: Set up Upstash Redis for rate limits and caching',
    })
  }

  // ============================================
  // 5. Meilisearch Check
  // ============================================
  if (process.env.MEILISEARCH_HOST) {
    try {
      const { MeiliSearch } = await import('meilisearch')
      const client = new MeiliSearch({
        host: process.env.MEILISEARCH_HOST,
        apiKey: process.env.MEILISEARCH_KEY,
      })

      const health = await client.health()

      if (health.status === 'available') {
        // Check if deals index exists
        try {
          const index = await client.getIndex('deals')
          const stats = await index.getStats()

          results.push({
            name: 'Meilisearch',
            status: 'success',
            message: 'Meilisearch connected',
            details: `Status: ${health.status}, Deals indexed: ${stats.numberOfDocuments}`,
          })
        } catch {
          results.push({
            name: 'Meilisearch',
            status: 'warning',
            message: 'Meilisearch connected, index not ready',
            details: 'Deals index not found',
            instructions: 'Run: npm run search:reindex',
          })
        }
      } else {
        results.push({
          name: 'Meilisearch',
          status: 'error',
          message: 'Meilisearch unhealthy',
          details: `Status: ${health.status}`,
          instructions: 'Start Meilisearch: docker compose -f docker-compose.dev.yml up -d',
        })
      }
    } catch (error: any) {
      results.push({
        name: 'Meilisearch',
        status: 'error',
        message: 'Meilisearch connection failed',
        details: error.message,
        instructions: 'Start Meilisearch: docker compose -f docker-compose.dev.yml up -d',
      })
    }
  } else {
    results.push({
      name: 'Meilisearch',
      status: 'warning',
      message: 'Meilisearch not configured',
      details: 'Search functionality disabled',
      instructions: 'Optional: Set MEILISEARCH_HOST=http://localhost:7700 and start with Docker',
    })
  }

  return results
}

export default async function OnboardingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const checks = await performHealthChecks()

  const successCount = checks.filter(c => c.status === 'success').length
  const errorCount = checks.filter(c => c.status === 'error').length
  const warningCount = checks.filter(c => c.status === 'warning').length
  const totalChecks = checks.length

  const allGood = errorCount === 0 && warningCount === 0

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">
          🚀 {locale === 'fr' ? 'Configuration & Onboarding' : 'التكوين والإعداد'}
        </h1>
        <p className="text-muted-foreground">
          {locale === 'fr'
            ? 'Vérification de la configuration de votre environnement local'
            : 'فحص تكوين بيئتك المحلية'}
        </p>
      </div>

      {/* Summary Card */}
      <Card className={`mb-8 ${allGood ? 'border-green-500' : errorCount > 0 ? 'border-red-500' : 'border-yellow-500'}`}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {allGood ? (
              <>
                <CheckCircle2 className="h-6 w-6 text-green-500" />
                {locale === 'fr' ? 'Tout est prêt !' : 'كل شيء جاهز!'}
              </>
            ) : errorCount > 0 ? (
              <>
                <XCircle className="h-6 w-6 text-red-500" />
                {locale === 'fr' ? 'Configuration incomplète' : 'التكوين غير مكتمل'}
              </>
            ) : (
              <>
                <AlertTriangle className="h-6 w-6 text-yellow-500" />
                {locale === 'fr' ? 'Configuration partielle' : 'تكوين جزئي'}
              </>
            )}
          </CardTitle>
          <CardDescription>
            {successCount} / {totalChecks} {locale === 'fr' ? 'vérifications réussies' : 'فحوصات نجحت'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Badge variant="default" className="bg-green-500">
              {successCount} {locale === 'fr' ? 'Succès' : 'نجاح'}
            </Badge>
            {errorCount > 0 && (
              <Badge variant="destructive">
                {errorCount} {locale === 'fr' ? 'Erreurs' : 'أخطاء'}
              </Badge>
            )}
            {warningCount > 0 && (
              <Badge variant="secondary" className="bg-yellow-500 text-white">
                {warningCount} {locale === 'fr' ? 'Avertissements' : 'تحذيرات'}
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Checks List */}
      <div className="space-y-4 mb-8">
        {checks.map((check, index) => (
          <Card key={index} className={`${
            check.status === 'success' ? 'border-green-200' :
            check.status === 'error' ? 'border-red-200' :
            'border-yellow-200'
          }`}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-lg">
                <div className="flex items-center gap-3">
                  {check.status === 'success' && <CheckCircle2 className="h-5 w-5 text-green-500" />}
                  {check.status === 'error' && <XCircle className="h-5 w-5 text-red-500" />}
                  {check.status === 'warning' && <AlertTriangle className="h-5 w-5 text-yellow-500" />}
                  <span>{check.name}</span>
                </div>
                <Badge variant={
                  check.status === 'success' ? 'default' :
                  check.status === 'error' ? 'destructive' :
                  'secondary'
                }>
                  {check.status === 'success' ? (locale === 'fr' ? 'OK' : 'موافق') :
                   check.status === 'error' ? (locale === 'fr' ? 'Erreur' : 'خطأ') :
                   (locale === 'fr' ? 'Optionnel' : 'اختياري')}
                </Badge>
              </CardTitle>
              <CardDescription>{check.message}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {check.details && (
                <div className="text-sm text-muted-foreground">
                  <strong>{locale === 'fr' ? 'Détails:' : 'التفاصيل:'}</strong> {check.details}
                </div>
              )}
              {check.instructions && (
                <Alert>
                  <AlertDescription>
                    <strong>{locale === 'fr' ? '💡 Solution:' : '💡 الحل:'}</strong> {check.instructions}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Resources */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {locale === 'fr' ? 'Ressources' : 'الموارد'}
          </CardTitle>
          <CardDescription>
            {locale === 'fr' 
              ? 'Documentation et fichiers de configuration'
              : 'الوثائق وملفات التكوين'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Link href="/RUN_LOCAL.md" target="_blank" className="block">
            <Button variant="outline" className="w-full justify-between">
              <span className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                RUN_LOCAL.md - {locale === 'fr' ? 'Guide de démarrage' : 'دليل البداية'}
              </span>
              <ExternalLink className="h-4 w-4" />
            </Button>
          </Link>

          <Link href="/.env.example" target="_blank" className="block">
            <Button variant="outline" className="w-full justify-between">
              <span className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                .env.example - {locale === 'fr' ? 'Variables d\'environnement' : 'متغيرات البيئة'}
              </span>
              <ExternalLink className="h-4 w-4" />
            </Button>
          </Link>

          <div className="pt-4 border-t">
            <h4 className="font-semibold mb-2">
              {locale === 'fr' ? '📋 Commandes utiles:' : '📋 أوامر مفيدة:'}
            </h4>
            <div className="space-y-1 text-sm font-mono bg-muted p-3 rounded">
              <div>npm run doctor</div>
              <div>npm run db:migrate</div>
              <div>npm run db:seed</div>
              <div>npm run search:reindex</div>
              <div>docker compose -f docker-compose.dev.yml up -d</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Next Steps */}
      {allGood ? (
        <Card className="mt-8 bg-green-50 border-green-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-700">
              <CheckCircle2 className="h-5 w-5" />
              {locale === 'fr' ? '🎉 Tout est prêt !' : '🎉 كل شيء جاهز!'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-green-700">
              {locale === 'fr'
                ? 'Votre environnement est correctement configuré. Vous pouvez maintenant :'
                : 'بيئتك تم تكوينها بشكل صحيح. يمكنك الآن:'}
            </p>
            <ul className="list-disc list-inside text-green-700 space-y-1">
              <li>
                <Link href={`/${locale}/hot`} className="underline">
                  {locale === 'fr' ? 'Voir les deals chauds' : 'عرض الصفقات الساخنة'}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/submit`} className="underline">
                  {locale === 'fr' ? 'Soumettre un deal' : 'إضافة صفقة'}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/search`} className="underline">
                  {locale === 'fr' ? 'Rechercher des deals' : 'البحث عن صفقات'}
                </Link>
              </li>
            </ul>
          </CardContent>
        </Card>
      ) : (
        <Alert className="mt-8">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {locale === 'fr'
              ? 'Veuillez corriger les erreurs ci-dessus avant de continuer. Consultez RUN_LOCAL.md pour des instructions détaillées.'
              : 'يرجى تصحيح الأخطاء أعلاه قبل المتابعة. راجع RUN_LOCAL.md للحصول على تعليمات مفصلة.'}
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}

