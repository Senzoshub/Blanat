import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { env } from '@/lib/env'

export async function GET(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${env.cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    console.log('🔔 Starting alerts cron job...')
    
    // Get all active alerts
    const activeAlerts = await prisma.alert.findMany({
      where: { isActive: true },
      include: {
        user: {
          include: { profile: true }
        }
      }
    })

    console.log(`📊 Found ${activeAlerts.length} active alerts`)

    let totalMatches = 0
    let totalNotifications = 0

    // Process each alert
    for (const alert of activeAlerts) {
      try {
        // Get deals created in the last 24 hours that match the alert query
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
        
        // Simple text search in deal titles and descriptions
        const matchingDeals = await prisma.deal.findMany({
          where: {
            status: 'APPROVED',
            createdAt: {
              gte: twentyFourHoursAgo
            },
            OR: [
              {
                title: {
                  contains: alert.query,
                  mode: 'insensitive'
                }
              },
              {
                description: {
                  contains: alert.query,
                  mode: 'insensitive'
                }
              },
              {
                tags: {
                  hasSome: alert.query.split(',').map(tag => tag.trim())
                }
              }
            ]
          },
          include: {
            merchant: { select: { name: true } },
            category: { select: { name: true } }
          },
          take: 10 // Limit to 10 deals per alert
        })

        console.log(`🔍 Alert "${alert.name}" (${alert.query}): found ${matchingDeals.length} matching deals`)

        if (matchingDeals.length > 0) {
          totalMatches += matchingDeals.length

          // Create notification for the user
          const notification = await prisma.notification.create({
            data: {
              type: 'ALERT',
              title: `Nouveaux deals pour "${alert.name}"`,
              content: `${matchingDeals.length} nouveau(x) deal(s) correspond(ent) à votre alerte "${alert.query}"`,
              userId: alert.userId,
              alertId: alert.id
            }
          })

          totalNotifications++

          // In development, log the alert details
          if (process.env.NODE_ENV === 'development') {
            console.log(`📧 [DEV] Alert notification sent to ${alert.user.email}:`)
            console.log(`   Alert: ${alert.name} (${alert.query})`)
            console.log(`   Matches: ${matchingDeals.length} deals`)
            console.log(`   Deals:`, matchingDeals.map(deal => `- ${deal.title} (${deal.merchant?.name || 'Unknown'})`).join('\n     '))
          } else {
            // Send daily digest email
            try {
              const { sendDailyDigestEmail } = await import('@/lib/email/sender');
              
              // Get user profile for name
              const userProfile = await prisma.userProfile.findUnique({
                where: { userId: alert.userId },
                select: { displayName: true }
              });

              const userName = userProfile?.displayName || alert.user.email.split('@')[0];
              
              await sendDailyDigestEmail({
                userEmail: alert.user.email,
                userName,
                alerts: [{
                  name: alert.name,
                  deals: matchingDeals.slice(0, 5).map(deal => {
                    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://morocco-deals.com';
                    return {
                      id: deal.id,
                      title: deal.title,
                      description: deal.description,
                      price: deal.priceMAD,
                      originalPrice: deal.originalMAD,
                      merchantName: deal.merchant?.name,
                      categoryName: deal.category.name,
                      url: `${siteUrl}/fr/deal/${deal.id}`
                    };
                  })
                }],
                locale: 'fr' // Default to French, could be dynamic based on user preference
              });

              console.log(`📧 Daily digest sent to ${alert.user.email} for alert "${alert.name}"`);
            } catch (error) {
              console.error(`Failed to send daily digest to ${alert.user.email}:`, error);
            }
          }
        }

        // Update last run time
        await prisma.alert.update({
          where: { id: alert.id },
          data: { lastRunAt: new Date() }
        })

      } catch (error) {
        console.error(`❌ Error processing alert ${alert.id}:`, error)
        // Continue with other alerts even if one fails
      }
    }

    const result = {
      success: true,
      processedAlerts: activeAlerts.length,
      totalMatches,
      totalNotifications,
      timestamp: new Date().toISOString()
    }

    console.log('✅ Alerts cron job completed:', result)
    
    return NextResponse.json(result)

  } catch (error) {
    console.error('❌ Alerts cron job error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Internal server error',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    )
  }
}
