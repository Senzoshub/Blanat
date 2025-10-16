import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { getMeiliClient, DEALS_INDEX, initializeMeilisearch } from '@/lib/meilisearch/client'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    // Check authentication
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      )
    }

    // TODO: Check if user is admin (in admin step)
    // For now, we'll check if user.role === 'ADMIN'
    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { role: true },
    })

    if (!dbUser || dbUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Accès refusé. Admin uniquement.' },
        { status: 403 }
      )
    }

    // Check if Meilisearch is available
    const meiliClient = getMeiliClient()
    if (!meiliClient) {
      return NextResponse.json(
        { error: 'Meilisearch non configuré' },
        { status: 503 }
      )
    }

    // Initialize index with settings
    await initializeMeilisearch()

    // Fetch approved deals
    const deals = await prisma.deal.findMany({
      where: {
        status: 'APPROVED',
      },
      include: {
        category: true,
        merchant: true,
        user: {
          include: {
            profile: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 1000, // Limit to latest 1000 deals
    })

    // Transform deals for indexing
    const documents = deals.map((deal) => ({
      id: deal.id,
      title: deal.title,
      description: deal.description,
      priceMAD: deal.priceMAD,
      originalMAD: deal.originalMAD,
      temperature: deal.temperature,
      hotScore: deal.hotScore,
      votesCount: deal.votesCount,
      city: deal.city,
      isLocal: deal.isLocal,
      tags: deal.tags,
      status: deal.status,
      categoryId: deal.categoryId,
      category: deal.category.name,
      merchantId: deal.merchantId,
      merchant: deal.merchant?.name || null,
      userId: deal.userId,
      userName: deal.user.profile?.displayName || deal.user.email,
      createdAt: deal.createdAt.toISOString(),
      updatedAt: deal.updatedAt.toISOString(),
    }))

    // Index documents
    const index = meiliClient.index(DEALS_INDEX)
    const task = await index.addDocuments(documents, {
      primaryKey: 'id',
    })

    return NextResponse.json({
      success: true,
      message: 'Réindexation lancée',
      task: {
        uid: task.taskUid,
        indexUid: task.indexUid,
      },
      stats: {
        documentsIndexed: documents.length,
        totalDeals: deals.length,
      },
    })
  } catch (error: any) {
    console.error('Reindex error:', error)
    return NextResponse.json(
      {
        error: 'Erreur lors de la réindexation',
        details: error.message,
      },
      { status: 500 }
    )
  }
}

export async function GET(request: Request) {
  try {
    // Check authentication
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      )
    }

    // Check if user is admin
    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { role: true },
    })

    if (!dbUser || dbUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Accès refusé. Admin uniquement.' },
        { status: 403 }
      )
    }

    // Check if Meilisearch is available
    const meiliClient = getMeiliClient()
    if (!meiliClient) {
      return NextResponse.json(
        {
          available: false,
          message: 'Meilisearch non configuré',
        },
        { status: 200 }
      )
    }

    // Get index stats
    const index = meiliClient.index(DEALS_INDEX)
    const stats = await index.getStats()

    return NextResponse.json({
      available: true,
      stats: {
        numberOfDocuments: stats.numberOfDocuments,
        isIndexing: stats.isIndexing,
        fieldDistribution: stats.fieldDistribution,
      },
    })
  } catch (error: any) {
    console.error('Get stats error:', error)
    return NextResponse.json(
      {
        error: 'Erreur lors de la récupération des stats',
        details: error.message,
      },
      { status: 500 }
    )
  }
}

