import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { dealSchema } from "@/lib/validators";
import { normalizeMerchantUrl } from "@/lib/links/normalize";
import { rateLimit, createRateLimitHeaders, createRateLimitKey, RATE_LIMITS } from "@/lib/rate";
import { verifyTurnstileToken, getTurnstileToken, getClientIP } from "@/lib/security/turnstile";
import { validateDealContent } from "@/lib/security/content-filter";
import { withRequestContext, createLogger, getRequestId, createErrorResponse } from "@/lib/log";

// GET /api/deals - List deals
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '10');
  const categorySlug = searchParams.get('category');
  const merchantSlug = searchParams.get('merchant');
  const status = searchParams.get('status') || 'APPROVED';
  const sortBy = searchParams.get('sortBy') || 'hot';

  const skip = (page - 1) * limit;
  const take = Math.min(limit, 100);

  const where: any = { status };
  if (categorySlug) {
    where.category = { slug: categorySlug };
  }
  if (merchantSlug) {
    where.merchant = { slug: merchantSlug };
  }

  let orderBy: any = {};
  if (sortBy === 'new') {
    orderBy = { createdAt: 'desc' };
  } else {
    orderBy = { temperature: 'desc' };
  }

  try {
    const deals = await prisma.deal.findMany({
      where,
      orderBy,
      skip,
      take,
      include: {
        merchant: { select: { name: true, slug: true, logoUrl: true } },
        category: { select: { name: true, slug: true } },
        author: { select: { displayName: true, avatarUrl: true } },
        _count: { select: { comments: true, votes: true } },
      },
    });

    const totalDeals = await prisma.deal.count({ where });

    return NextResponse.json({
      deals,
      pagination: {
        total: totalDeals,
        page,
        limit: take,
        totalPages: Math.ceil(totalDeals / take),
      },
    });
  } catch (error) {
    console.error('Error fetching deals:', error);
    return NextResponse.json({ error: 'Failed to fetch deals' }, { status: 500 });
  }
}

// POST /api/deals - Create a new deal
export async function POST(request: NextRequest) {
  const startTime = Date.now();
  const requestId = getRequestId(request);
  const logger = createLogger({ requestId, handler: 'deals_create' });

  try {
    logger.info('Starting deal creation request');

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      logger.warn('Deal creation failed: authentication required');
      return NextResponse.json(
        createErrorResponse('Authentication required', 401, null, requestId),
        { status: 401 }
      );
    }

    logger.info('User authenticated for deal creation', { userId: user.id });

    // Rate limiting
    const rateLimitKey = createRateLimitKey(user.id, 'deals_create');
    const rateLimitResult = await rateLimit({
      key: rateLimitKey,
      ...RATE_LIMITS.DEALS_CREATE
    });
    
    if (!rateLimitResult.allowed) {
      logger.warn('Deal creation failed: rate limit exceeded', { userId: user.id });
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

    // Check if user is new (less than 24 hours old)
    const userProfile = await prisma.userProfile.findUnique({
      where: { userId: user.id }
    });
    
    const isNewUser = userProfile && 
      (Date.now() - userProfile.createdAt.getTime()) < 24 * 60 * 60 * 1000;

    // Stricter rate limit for new users
    if (isNewUser) {
      const { allowed: newUserAllowed, headers: newUserHeaders } = await checkRateLimit(
        request,
        'deals:create:new_user',
        user.id
      );
      
      if (!newUserAllowed) {
        return NextResponse.json(
          { error: 'New users are limited to 1 deal per hour.' },
          { status: 429, headers: newUserHeaders }
        );
      }
    }

    // Turnstile verification for new users
    const body = await request.json();
    if (isNewUser) {
      const turnstileToken = getTurnstileToken(request);
      if (turnstileToken) {
        const clientIP = getClientIP(request);
        const turnstileVerification = await verifyTurnstileToken(turnstileToken, clientIP);
        if (!turnstileVerification.success) {
          return NextResponse.json(
            { error: `Turnstile verification failed: ${turnstileVerification.error}` },
            { status: 400 }
          );
        }
      }
    }

    // Validate with Zod
    const validationResult = dealSchema.safeParse(body);
    if (!validationResult.success) {
      logger.warn('Deal creation failed: validation error', { 
        userId: user.id,
        errors: validationResult.error.errors 
      });
      return NextResponse.json(
        createErrorResponse(
          'Invalid data',
          400,
          { details: validationResult.error.errors },
          requestId
        ),
        { status: 400 }
      );
    }

    const data = validationResult.data;
    
    // Validate and sanitize content
    const contentValidation = validateDealContent({
      title: data.title,
      description: data.description,
      link: data.link
    });
    
    if (!contentValidation.isValid) {
      logger.warn('Deal creation failed: content validation error', { 
        userId: user.id,
        errors: contentValidation.errors 
      });
      return NextResponse.json(
        createErrorResponse(
          'Content validation failed',
          400,
          { details: contentValidation.errors },
          requestId
        ),
        { status: 400 }
      );
    }


    // Normalize the deal URL
    const normalizedUrl = normalizeMerchantUrl(data.link);

    // Handle merchant creation if needed
    let merchantId = data.merchantId;
    if (data.newMerchantName) {
      // Check if we're in development or if merchant creation is allowed
      const isDev = process.env.NODE_ENV === 'development';
      const allowMerchantCreation = process.env.ALLOW_MERCHANT_CREATION === 'true';
      
      if (!isDev && !allowMerchantCreation) {
        return NextResponse.json(
          { error: 'Merchant creation is not allowed in production' },
          { status: 403 }
        );
      }

      // Check if merchant already exists
      const existingMerchant = await prisma.merchant.findFirst({
        where: {
          OR: [
            { name: { equals: data.newMerchantName, mode: 'insensitive' } },
            { slug: data.newMerchantName.toLowerCase().replace(/[^a-z0-9]/g, '-') }
          ]
        }
      });

      if (existingMerchant) {
        merchantId = existingMerchant.id;
      } else {
        const merchant = await prisma.merchant.create({
          data: {
            name: data.newMerchantName,
            slug: data.newMerchantName.toLowerCase().replace(/[^a-z0-9]/g, '-'),
            isActive: true,
            isLocal: data.isLocal || false // Default to false for new merchants
          }
        });
        merchantId = merchant.id;
      }
    }

    // Create the deal
    const deal = await prisma.deal.create({
      data: {
        title: contentValidation.sanitizedTitle,
        description: contentValidation.sanitizedDescription,
        link: normalizedUrl,
        priceMAD: data.priceMAD,
        originalMAD: data.originalMAD,
        couponCode: data.couponCode,
        tags: data.tags || [],
        isLocal: data.isLocal || false,
        city: data.city,
        imageUrl: data.imageUrl,
        status: 'PENDING', // All deals start as pending
        hotScore: 0,
        temperature: 0,
        authorId: user.id,
        merchantId,
        categoryId: data.categoryId,
        expiresAt: data.expiresAt
      },
      include: {
        merchant: { select: { name: true, slug: true } },
        category: { select: { name: true, slug: true } },
        author: { select: { displayName: true } }
      }
    });

    // Check for auto-approval
    try {
      const { autoApproveDeal } = await import('@/lib/auto-approval');
      const autoApprovalResult = await autoApproveDeal(deal.id);
      
      if (autoApprovalResult.approved) {
        console.log(`Deal ${deal.id} auto-approved: ${autoApprovalResult.reason}`);
      } else {
        console.log(`Deal ${deal.id} requires manual review: ${autoApprovalResult.reason}`);
      }
    } catch (error) {
      console.error('Error during auto-approval check:', error);
      // Continue with manual review if auto-approval fails
    }

    // Log successful creation
    logger.info('Deal created successfully', {
      dealId: deal.id,
      userId: user.id,
      merchantId: deal.merchantId,
      categoryId: deal.categoryId,
      processingTime: Date.now() - startTime
    });

    // Revalidate cache
    const { revalidateTag } = await import('next/cache');
    revalidateTag('deals');
    revalidateTag('deals-list');
    if (deal.categoryId) {
      revalidateTag(`category-${deal.categoryId}`);
    }
    if (deal.merchantId) {
      revalidateTag(`merchant-${deal.merchantId}`);
    }

    return NextResponse.json({ 
      id: deal.id,
      deal: {
        id: deal.id,
        title: deal.title,
        status: deal.status,
        merchant: deal.merchant,
        category: deal.category,
        author: deal.author
      }
    }, { status: 201 });

  } catch (error) {
    logger.error('Deal creation failed: unexpected error', error as Error, { userId: user?.id });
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