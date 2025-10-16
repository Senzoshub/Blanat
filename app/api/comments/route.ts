import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { commentSchema } from "@/lib/validators";
import { rateLimit, createRateLimitHeaders, createRateLimitKey, RATE_LIMITS } from "@/lib/rate";
import { validateComment } from "@/lib/security/content-filter";
import { withRequestContext, createLogger, getRequestId, createErrorResponse } from "@/lib/log";

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// POST /api/comments - Create a new comment
export async function POST(request: NextRequest) {
  const startTime = Date.now();
  const requestId = getRequestId(request);
  const logger = createLogger({ requestId, handler: 'comments_create' });

  try {
    logger.info('Starting comment creation request');

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      logger.warn('Comment creation failed: authentication required');
      return NextResponse.json(
        createErrorResponse('Authentication required', 401, null, requestId),
        { status: 401 }
      );
    }

    logger.info('User authenticated for comment creation', { userId: user.id });

    // Rate limiting for comments
    // Rate limiting
    const rateLimitKey = createRateLimitKey(user.id, 'comments_create');
    const rateLimitResult = await rateLimit({
      key: rateLimitKey,
      ...RATE_LIMITS.COMMENTS_CREATE
    });
    
    if (!rateLimitResult.allowed) {
      logger.warn('Comment creation failed: rate limit exceeded', { userId: user.id });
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
    const validationResult = commentSchema.safeParse(body);

    if (!validationResult.success) {
      logger.warn('Comment creation failed: validation error', { 
        userId: user.id,
        errors: validationResult.error.errors 
      });
      return NextResponse.json(
        createErrorResponse(
          'Invalid comment data',
          400,
          { details: validationResult.error.errors },
          requestId
        ),
        { status: 400 }
      );
    }

    const data = validationResult.data;
    
    // Validate and sanitize comment content
    const contentValidation = validateComment({
      body: data.body,
      parentId: data.parentId
    });
    
    if (!contentValidation.isValid) {
      return NextResponse.json(
        { 
          error: 'Comment validation failed',
          details: contentValidation.errors
        },
        { status: 400 }
      );
    }


    // Verify the deal exists and get author info
    const deal = await prisma.deal.findUnique({
      where: { id: data.dealId },
      select: { 
        id: true, 
        status: true,
        title: true,
        userId: true,
        user: {
          select: { 
            email: true,
            profile: { select: { displayName: true } }
          }
        }
      }
    });

    if (!deal) {
      return NextResponse.json({ error: 'Deal not found' }, { status: 404 });
    }

    if (deal.status !== 'APPROVED') {
      return NextResponse.json({ error: 'Cannot comment on this deal' }, { status: 403 });
    }

    // If parentId is provided, verify the parent comment exists and belongs to the same deal
    if (data.parentId) {
      const parentComment = await prisma.comment.findUnique({
        where: { id: data.parentId },
        select: { id: true, dealId: true, status: true }
      });

      if (!parentComment) {
        return NextResponse.json({ error: 'Parent comment not found' }, { status: 404 });
      }

      if (parentComment.dealId !== data.dealId) {
        return NextResponse.json({ error: 'Invalid parent comment' }, { status: 400 });
      }

      if (parentComment.status !== 'OK') {
        return NextResponse.json({ error: 'Cannot reply to this comment' }, { status: 403 });
      }
    }

    // Create the comment
    const comment = await prisma.comment.create({
      data: {
        body: contentValidation.sanitizedBody,
        dealId: data.dealId,
        parentId: data.parentId,
        userId: user.id,
        status: 'OK',
        score: 0
      },
      include: {
        user: {
          include: { profile: true }
        },
        _count: {
          select: { replies: true }
        }
      }
    });

    // Log successful creation
    log = await withRequestContext('comment.created', {
      commentId: comment.id,
      dealId: comment.dealId,
      userId: user.id,
      parentId: comment.parentId,
      processingTime: Date.now() - startTime
    });

    return NextResponse.json({ 
      comment: {
        id: comment.id,
        body: comment.body,
        createdAt: comment.createdAt,
        updatedAt: comment.updatedAt,
        status: comment.status,
        score: comment.score,
        user: {
          id: comment.user.id,
          displayName: comment.user.profile?.displayName || comment.user.email?.split('@')[0] || 'Utilisateur',
          avatarUrl: comment.user.profile?.avatarUrl
        },
        repliesCount: comment._count.replies
      }
    }, { status: 201 });

    // Send email notification to deal author if comment is not from the author
    if (comment.userId !== deal.userId) {
      try {
        const { sendNewCommentEmail } = await import('@/lib/email/sender');
        
        const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://morocco-deals.com';
        const dealUrl = `${siteUrl}/fr/deal/${data.dealId}`;
        
        await sendNewCommentEmail({
          dealAuthorEmail: deal.user.email,
          dealAuthorName: deal.user.profile?.displayName || deal.user.email.split('@')[0],
          dealTitle: deal.title,
          dealUrl,
          commentAuthor: comment.user.profile?.displayName || comment.user.email.split('@')[0],
          commentContent: contentValidation.sanitizedBody,
          locale: 'fr' // Default to French, could be dynamic based on user preference
        });
        
        logger.info(`New comment email sent to deal author ${deal.user.email}`, {
          dealId: data.dealId,
          commentId: comment.id,
          commentAuthor: comment.user.email
        });
      } catch (error) {
        logger.error('Failed to send new comment email', error as Error, {
          dealId: data.dealId,
          commentId: comment.id,
          dealAuthorEmail: deal.user.email
        });
        // Don't fail the comment creation if email fails
      }
    }

    // Revalidate cache
    const { revalidateTag } = await import('next/cache');
    revalidateTag(`deal-${data.dealId}`);
    revalidateTag(`comments-${data.dealId}`);

  } catch (error) {
    logger.error('Comment creation failed: unexpected error', error as Error, { userId: user?.id });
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

// GET /api/comments - List comments for a deal
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const dealId = searchParams.get('dealId');
    const status = searchParams.get('status') || 'OK';

    if (!dealId) {
      return NextResponse.json({ error: 'dealId is required' }, { status: 400 });
    }

    // Verify the deal exists
    const deal = await prisma.deal.findUnique({
      where: { id: dealId },
      select: { id: true, status: true }
    });

    if (!deal) {
      return NextResponse.json({ error: 'Deal not found' }, { status: 404 });
    }

    // Get comments with nested replies
    const comments = await prisma.comment.findMany({
      where: {
        dealId,
        status: status as any,
        parentId: null // Only top-level comments
      },
      include: {
        user: {
          include: { profile: true }
        },
        replies: {
          where: { status: status as any },
          include: {
            user: {
              include: { profile: true }
            },
            _count: {
              select: { replies: true }
            }
          },
          orderBy: { createdAt: 'asc' }
        },
        _count: {
          select: { replies: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Transform to match expected format
    const formattedComments = comments.map(comment => ({
      id: comment.id,
      body: comment.body,
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt,
      status: comment.status,
      score: comment.score,
      user: {
        id: comment.user.id,
        displayName: comment.user.profile?.displayName || comment.user.email?.split('@')[0] || 'Utilisateur',
        avatarUrl: comment.user.profile?.avatarUrl
      },
      replies: comment.replies.map(reply => ({
        id: reply.id,
        body: reply.body,
        createdAt: reply.createdAt,
        updatedAt: reply.updatedAt,
        status: reply.status,
        score: reply.score,
        user: {
          id: reply.user.id,
          displayName: reply.user.profile?.displayName || reply.user.email?.split('@')[0] || 'Utilisateur',
          avatarUrl: reply.user.profile?.avatarUrl
        },
        repliesCount: reply._count.replies
      })),
      repliesCount: comment._count.replies
    }));

    return NextResponse.json({ comments: formattedComments });

  } catch (error) {
    console.error('Error fetching comments:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
