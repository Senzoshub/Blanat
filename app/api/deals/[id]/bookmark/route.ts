import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/security/rate-limit-middleware";
import { withRequestContext } from "@/lib/log";

// POST /api/deals/[id]/bookmark - Toggle bookmark
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const startTime = Date.now();
  let log: Awaited<ReturnType<typeof withRequestContext>> | null = null;

  try {
    log = await withRequestContext(request);
    
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      log.warn('Unauthorized attempt to bookmark deal');
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    // Rate limiting
    const { allowed, headers } = await checkRateLimit(
      request,
      'deals:bookmark',
      user.id
    );
    
    if (!allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429, headers }
      );
    }

    const { id: dealId } = await params;

    // Get the deal
    const deal = await prisma.deal.findUnique({
      where: { id: dealId },
      select: { 
        id: true, 
        title: true,
        status: true
      }
    });

    if (!deal) {
      log.warn(`Attempt to bookmark non-existent deal ${dealId}`, { userId: user.id });
      return NextResponse.json({ error: 'Deal not found' }, { status: 404 });
    }

    if (deal.status !== 'APPROVED') {
      return NextResponse.json({ error: 'Can only bookmark approved deals' }, { status: 400 });
    }

    // Check if bookmark already exists
    const existingBookmark = await prisma.bookmark.findUnique({
      where: {
        dealId_userId: {
          dealId,
          userId: user.id
        }
      }
    });

    let isBookmarked = false;

    if (existingBookmark) {
      // Remove bookmark
      await prisma.bookmark.delete({
        where: { id: existingBookmark.id }
      });
      isBookmarked = false;
      
      log.info(`Bookmark removed for deal ${dealId} by user ${user.id}`, {
        dealTitle: deal.title
      });
    } else {
      // Add bookmark
      await prisma.bookmark.create({
        data: {
          dealId,
          userId: user.id
        }
      });
      isBookmarked = true;
      
      log.info(`Bookmark added for deal ${dealId} by user ${user.id}`, {
        dealTitle: deal.title
      });
    }

    return NextResponse.json({
      success: true,
      isBookmarked,
      dealId
    });

  } catch (error) {
    log?.error('Error toggling bookmark', { error: error instanceof Error ? error.message : String(error) });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  } finally {
    log?.end(startTime);
  }
}

// GET /api/deals/[id]/bookmark - Check if deal is bookmarked
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: dealId } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ isBookmarked: false });
    }

    const bookmark = await prisma.bookmark.findUnique({
      where: {
        dealId_userId: {
          dealId,
          userId: user.id
        }
      }
    });

    return NextResponse.json({
      isBookmarked: !!bookmark
    });

  } catch (error) {
    console.error('Error checking bookmark status:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
