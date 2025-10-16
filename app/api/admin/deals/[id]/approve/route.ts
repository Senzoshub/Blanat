import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { handleKarmaEvent } from "@/lib/karma";

// POST /api/admin/deals/[id]/approve - Approve a deal
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const log = {
    info: (...args: any[]) => console.info('[admin.deal.approve]', ...args),
    warn: (...args: any[]) => console.warn('[admin.deal.approve]', ...args),
    error: (...args: any[]) => console.error('[admin.deal.approve]', ...args),
  };

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      log.warn('Unauthorized attempt to approve deal');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // TODO: Implement proper admin/moderator role check
    // For now, we'll allow any authenticated user to approve deals
    // In production, this should be restricted to admin/moderator roles
    log.warn('Admin role check is NOT implemented. This needs to be secured.');

    const { id: dealId } = await params;

    // Get the deal
    const deal = await prisma.deal.findUnique({
      where: { id: dealId },
      select: { 
        id: true, 
        status: true, 
        userId: true,
        title: true
      }
    });

    if (!deal) {
      log.warn(`Attempt to approve non-existent deal ${dealId}`, { userId: user.id });
      return NextResponse.json({ error: 'Deal not found' }, { status: 404 });
    }

    if (deal.status === 'APPROVED') {
      return NextResponse.json({ message: 'Deal already approved' }, { status: 200 });
    }

    if (deal.status === 'REJECTED') {
      return NextResponse.json({ error: 'Cannot approve a rejected deal' }, { status: 400 });
    }

    // Approve the deal
    const updatedDeal = await prisma.deal.update({
      where: { id: dealId },
      data: { 
        status: 'APPROVED',
        updatedAt: new Date()
      },
      include: {
        user: {
          select: {
            email: true,
            profile: { select: { displayName: true } },
          },
        },
        merchant: { select: { name: true } },
        category: { select: { name: true } },
      }
    });

    // Award karma to the author
    await handleKarmaEvent({
      type: 'deal_approved',
      authorId: deal.userId
    });

    // Send approval email to deal author
    try {
      const { sendDealApprovedEmail } = await import('@/lib/email/sender');
      
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://morocco-deals.com';
      const dealUrl = `${siteUrl}/fr/deal/${dealId}`;
      
      await sendDealApprovedEmail({
        userEmail: updatedDeal.user.email,
        userName: updatedDeal.user.profile?.displayName || updatedDeal.user.email.split('@')[0],
        dealTitle: updatedDeal.title,
        dealDescription: updatedDeal.description ?? '',
        dealPrice: updatedDeal.priceMAD,
        dealOriginalPrice: updatedDeal.originalMAD ?? undefined,
        merchantName: updatedDeal.merchant?.name,
        categoryName: updatedDeal.category.name,
        dealUrl,
        locale: 'fr' // Default to French, could be dynamic based on user preference
      });
      
      log.info(`Approval email sent to deal author ${updatedDeal.user.email}`, {
        dealId,
        dealTitle: updatedDeal.title
      });
    } catch (error) {
      log.error('Failed to send approval email', {
        error: error instanceof Error ? error.message : String(error),
        dealId,
        authorEmail: updatedDeal.user.email
      });
      // Don't fail the approval if email fails
    }

    log.info(`Deal ${dealId} approved by user ${user.id}`, { 
      authorId: deal.userId,
      dealTitle: updatedDeal.title
    });

    return NextResponse.json({ 
      message: 'Deal approved successfully',
      deal: {
        id: updatedDeal.id,
        status: updatedDeal.status,
        title: updatedDeal.title,
        author: updatedDeal.user
      }
    }, { status: 200 });

  } catch (error) {
    log.error('Error approving deal', { error: error instanceof Error ? error.message : String(error) });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/admin/deals/[id]/approve - Reject a deal
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const log = {
    info: (...args: any[]) => console.info('[admin.deal.reject]', ...args),
    warn: (...args: any[]) => console.warn('[admin.deal.reject]', ...args),
    error: (...args: any[]) => console.error('[admin.deal.reject]', ...args),
  };

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      log.warn('Unauthorized attempt to reject deal');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // TODO: Implement proper admin/moderator role check
    log.warn('Admin role check is NOT implemented. This needs to be secured.');

    const { id: dealId } = await params;

    // Get the deal
    const deal = await prisma.deal.findUnique({
      where: { id: dealId },
      select: { 
        id: true, 
        status: true, 
        userId: true,
        title: true
      }
    });

    if (!deal) {
      log.warn(`Attempt to reject non-existent deal ${dealId}`, { userId: user.id });
      return NextResponse.json({ error: 'Deal not found' }, { status: 404 });
    }

    if (deal.status === 'REJECTED') {
      return NextResponse.json({ message: 'Deal already rejected' }, { status: 200 });
    }

    // Reject the deal
    const updatedDeal = await prisma.deal.update({
      where: { id: dealId },
      data: { 
        status: 'REJECTED',
        updatedAt: new Date()
      },
      include: {
        user: { select: { email: true, profile: { select: { displayName: true } } } }
      }
    });

    // No karma awarded for rejected deals
    log.info(`Deal ${dealId} rejected by user ${user.id}`, { 
      authorId: deal.userId,
      dealTitle: deal.title
    });

    return NextResponse.json({ 
      message: 'Deal rejected successfully',
      deal: {
        id: updatedDeal.id,
        status: updatedDeal.status,
        title: updatedDeal.title,
        author: updatedDeal.user
      }
    }, { status: 200 });

  } catch (error) {
    log.error('Error rejecting deal', { error: error instanceof Error ? error.message : String(error) });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
