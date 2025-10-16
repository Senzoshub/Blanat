import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resend } from '@/lib/email/client'
import { generateAlertEmail, generateAlertEmailText } from '@/lib/email/alert-templates'
import { Prisma } from '@prisma/client'

export const maxDuration = 300 // 5 minutes max execution

export async function GET(request: NextRequest) {
  try {
    // Verify cron secret
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get frequency from query (instant or daily)
    const { searchParams } = new URL(request.url)
    const frequency = searchParams.get('frequency') || 'INSTANT'

    console.log(`Running ${frequency} alerts cron...`)

    // Get active alerts for this frequency
    const alerts = await prisma.alert.findMany({
      where: {
        isActive: true,
        frequency: frequency as 'INSTANT' | 'DAILY',
      },
      include: {
        user: {
          select: {
            email: true,
            username: true,
          },
        },
      },
    })

    console.log(`Found ${alerts.length} active ${frequency} alerts`)

    let processed = 0
    let sent = 0
    let errors = 0

    for (const alert of alerts) {
      try {
        // Determine time window
        const since = alert.lastRunAt || new Date(Date.now() - 5 * 60 * 1000) // Last 5 min or since last run

        // Build Prisma query
        const where: Prisma.DealWhereInput = {
          status: 'APPROVED',
          createdAt: {
            gte: since,
          },
        }

        // Add filters
        if (alert.keyword) {
          where.OR = [
            { title: { contains: alert.keyword, mode: 'insensitive' } },
            { description: { contains: alert.keyword, mode: 'insensitive' } },
            { tags: { has: alert.keyword } },
          ]
        }

        if (alert.categoryId) {
          where.categoryId = alert.categoryId
        }

        if (alert.merchantId) {
          where.merchantId = alert.merchantId
        }

        if (alert.minPrice !== null) {
          where.price = { ...where.price, gte: alert.minPrice }
        }

        if (alert.maxPrice !== null) {
          where.price = { ...where.price, lte: alert.maxPrice }
        }

        if (alert.isLocal !== null) {
          where.isLocal = alert.isLocal
        }

        // Fetch matching deals
        const deals = await prisma.deal.findMany({
          where,
          include: {
            merchant: {
              select: { name: true },
            },
          },
          orderBy: {
            temperature: 'desc',
          },
          take: 5, // Top 5 deals
        })

        processed++

        // Skip if no new deals
        if (deals.length === 0) {
          // Still update lastRunAt
          await prisma.alert.update({
            where: { id: alert.id },
            data: { lastRunAt: new Date() },
          })
          continue
        }

        // Send email
        const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
        const locale = process.env.NEXT_PUBLIC_DEFAULT_LOCALE === 'ar' ? 'ar' : 'fr'

        const htmlContent = generateAlertEmail(alert.name, deals, siteUrl, locale)
        const textContent = generateAlertEmailText(alert.name, deals, siteUrl, locale)

        await resend.emails.send({
          from: 'Morocco Deals <alerts@yourdomain.com>', // TODO: Replace with verified domain
          to: [alert.user.email],
          subject: locale === 'ar' 
            ? `🔔 ${alert.name} - ${deals.length} عرض جديد`
            : `🔔 ${alert.name} - ${deals.length} nouveau${deals.length > 1 ? 'x' : ''} deal${deals.length > 1 ? 's' : ''}`,
          html: htmlContent,
          text: textContent,
        })

        sent++

        // Create notification rows
        await prisma.notification.createMany({
          data: deals.map(deal => ({
            userId: alert.userId,
            alertId: alert.id,
            type: 'ALERT',
            title: `New deal: ${deal.title}`,
            content: `${deal.price} MAD - ${deal.merchant?.name || 'Deal'}`,
          })),
        })

        // Update lastRunAt
        await prisma.alert.update({
          where: { id: alert.id },
          data: { lastRunAt: new Date() },
        })

        console.log(`Sent ${deals.length} deals to ${alert.user.email} for alert "${alert.name}"`)
      } catch (error) {
        console.error(`Error processing alert ${alert.id}:`, error)
        errors++
      }
    }

    return NextResponse.json({
      success: true,
      frequency,
      alerts: alerts.length,
      processed,
      sent,
      errors,
    })
  } catch (error) {
    console.error('Alerts cron error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
