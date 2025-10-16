import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { calculateHotScore } from '@/lib/hot-score'
import { setDealTemperature, invalidateHotDealsCache } from '@/lib/redis/cache'
import { sendHotDealAlert } from '@/lib/email/client'
import { env } from '@/lib/env'

export async function GET(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${env.cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    // Get all active deals from last 7 days
    const deals = await prisma.deal.findMany({
      where: {
        status: 'APPROVED',
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
      },
      include: {
        votes: true,
      },
    })

    // Calculate and update hot scores
    const updates = []
    for (const deal of deals) {
      const upvotes = deal.votes.filter((v) => v.type === 'UP').length
      const downvotes = deal.votes.filter((v) => v.type === 'DOWN').length
      
      const temperature = calculateHotScore({
        upvotes,
        downvotes,
        createdAt: deal.createdAt,
      })

      // Update in database
      updates.push(
        prisma.deal.update({
          where: { id: deal.id },
          data: { temperature },
        })
      )

      // Cache the temperature
      await setDealTemperature(deal.id, temperature)

      // Send alerts for very hot deals (> 100)
      if (temperature >= 100 && deal.temperature < 100) {
        // TODO: Send to subscribed users
        console.log(`Hot deal alert: ${deal.title} - ${temperature}°`)
      }
    }

    await Promise.all(updates)

    // Invalidate hot deals cache
    await invalidateHotDealsCache()

    return NextResponse.json({
      success: true,
      updatedDeals: deals.length,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Cron job error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

