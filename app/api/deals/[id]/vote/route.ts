import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { voteSchema } from "@/lib/validators";
import { rateLimit, createRateLimitHeaders, createRateLimitKey, RATE_LIMITS } from "@/lib/rate";
import { computeHotScore } from "@/lib/ranking";
import { withRequestContext, createLogger, getRequestId, createErrorResponse } from "@/lib/log";
import { handleKarmaEvent } from "@/lib/karma";

// POST /api/deals/[id]/vote - Vote on a deal
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const startTime = Date.now();
  const requestId = getRequestId(request);
  const logger = createLogger({ requestId, handler: 'deal_vote' });

  try {
    const { id: dealId } = await params;
    logger.info('Starting deal vote request', { dealId });

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      logger.warn('Deal vote failed: authentication required', { dealId });
      return NextResponse.json(
        createErrorResponse('Authentication required', 401, null, requestId),
        { status: 401 }
      );
    }

    logger.info('User authenticated for deal vote', { dealId, userId: user.id });

    // Rate limiting for voting
    // Rate limiting
    const rateLimitKey = createRateLimitKey(user.id, 'votes');
    const rateLimitResult = await rateLimit({
      key: rateLimitKey,
      ...RATE_LIMITS.VOTES
    });
    
    if (!rateLimitResult.allowed) {
      logger.warn('Deal vote failed: rate limit exceeded', { dealId, userId: user.id });
      const headers = createRateLimitHeaders(rateLimitResult);
      return NextResponse.json(
        createErrorResponse(
          'Rate limit exceeded. Please try again later.',
          429,
          { retryAfter: rateLimitResult.retryAfter },
          requestId
        ),
        { status: 429, headers }
      );
    }

    const body = await request.json();
    const validationResult = voteSchema.safeParse({ ...body, dealId });

    if (!validationResult.success) {
      logger.warn('Deal vote failed: validation error', { 
        dealId,
        userId: user.id,
        errors: validationResult.error.errors 
      });
      return NextResponse.json(
        createErrorResponse(
          'Invalid vote data',
          400,
          { details: validationResult.error.errors },
          requestId
        ),
        { status: 400 }
      );
    }

    const { delta } = validationResult.data;

    // Get the deal and existing vote
    const [deal, existingVote] = await Promise.all([
      prisma.deal.findUnique({
        where: { id: dealId },
        include: { votes: true }
      }),
      prisma.vote.findUnique({
        where: {
          dealId_userId: {
            dealId,
            userId: user.id
          }
        }
      })
    ]);

    if (!deal) {
      return NextResponse.json({ error: 'Deal not found' }, { status: 404 });
    }

    let newVote: any = null;
    let voteDelta = 0;

    // Handle vote logic
    if (existingVote) {
      if (existingVote.delta === delta) {
        // Same vote - remove it
        await prisma.vote.delete({
          where: { id: existingVote.id }
        });
        voteDelta = -existingVote.delta; // Subtract the removed vote
      } else {
        // Opposite vote - switch it
        newVote = await prisma.vote.update({
          where: { id: existingVote.id },
          data: { 
            delta,
            updatedAt: new Date()
          }
        });
        voteDelta = delta - existingVote.delta; // Net change
      }
    } else {
      // New vote
      newVote = await prisma.vote.create({
        data: {
          dealId,
          userId: user.id,
          delta
        }
      });
      voteDelta = delta;
    }

    // Recalculate hot score and temperature
    const updatedVotes = await prisma.vote.findMany({
      where: { dealId }
    });

    const { hotScore, temperature, ups, downs } = computeHotScore(
      updatedVotes,
      deal.createdAt
    );

    // Update deal with new scores
    const updatedDeal = await prisma.deal.update({
      where: { id: dealId },
      data: {
        hotScore,
        temperature,
        lastVotedAt: new Date()
      },
      include: {
        merchant: { select: { name: true, slug: true } },
        category: { select: { name: true, slug: true } },
        author: { select: { displayName: true } }
      }
    });

    // Update karma for the deal author if vote changed
    if (voteDelta !== 0) {
      await handleKarmaEvent({
        type: 'deal_vote',
        dealId,
        delta: voteDelta
      });
    }

    // Log successful vote
    logger.info('Deal vote processed successfully', {
      dealId,
      userId: user.id,
      delta,
      voteDelta,
      newHotScore: hotScore,
      newTemperature: temperature,
      processingTime: Date.now() - startTime
    });

    // Revalidate cache
    const { revalidateTag } = await import('next/cache');
    revalidateTag(`deal-${dealId}`);
    revalidateTag('deals-list');
    revalidateTag('deals-hot');

    return NextResponse.json({
      success: true,
      deal: {
        id: dealId,
        hotScore,
        temperature,
        ups,
        downs,
        userVote: newVote?.delta || null
      }
    });

  } catch (error) {
    console.error('Error processing vote:', error);
    
    logger.error('Deal vote failed: unexpected error', error as Error, { dealId, userId: user?.id });
    return NextResponse.json(
      createErrorResponse(
        'Internal server error',
        500,
        process.env.NODE_ENV === 'development' ? { error: (error as Error).message } : undefined,
        requestId
      ),
      { status: 500 }
    );
  }
}

// GET /api/deals/[id]/vote - Get vote stats for a deal
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: dealId } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Get deal with votes
    const deal = await prisma.deal.findUnique({
      where: { id: dealId },
      include: { votes: true }
    });

    if (!deal) {
      return NextResponse.json({ error: 'Deal not found' }, { status: 404 });
    }

    // Calculate current stats
    const { hotScore, temperature, ups, downs } = computeHotScore(
      deal.votes,
      deal.createdAt
    );

    // Get user's vote if authenticated
    let userVote = null;
    if (user) {
      const userVoteRecord = await prisma.vote.findUnique({
        where: {
          dealId_userId: {
            dealId,
            userId: user.id
          }
        }
      });
      userVote = userVoteRecord?.delta || null;
    }

    return NextResponse.json({
      dealId,
      hotScore,
      temperature,
      ups,
      downs,
      userVote,
      totalVotes: ups + downs
    });

  } catch (error) {
    console.error('Error fetching vote stats:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}