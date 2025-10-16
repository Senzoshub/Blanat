import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { checkRateLimit } from "@/lib/security/rate-limit-middleware";
import { withRequestContext } from "@/lib/log";

const reportSchema = z.object({
  type: z.enum(['deal', 'comment']),
  targetId: z.string().min(1),
  reason: z.enum([
    'spam',
    'inappropriate_content',
    'fake_deal',
    'misleading',
    'duplicate',
    'other'
  ]),
  description: z.string().max(500).optional()
});

// POST /api/report - Report content
export async function POST(request: NextRequest) {
  const startTime = Date.now();
  let log: Awaited<ReturnType<typeof withRequestContext>> | null = null;

  try {
    log = await withRequestContext(request);
    
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      log.warn('Unauthorized attempt to report content');
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    // Rate limiting
    const { allowed, headers } = await checkRateLimit(
      request,
      'reports:create',
      user.id
    );
    
    if (!allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429, headers }
      );
    }

    const body = await request.json();
    const validationResult = reportSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { 
          error: 'Invalid report data',
          details: validationResult.error.errors
        },
        { status: 400 }
      );
    }

    const { type, targetId, reason, description } = validationResult.data;

    // Verify the target exists
    let targetExists = false;
    if (type === 'deal') {
      const deal = await prisma.deal.findUnique({
        where: { id: targetId },
        select: { id: true, title: true, status: true }
      });
      targetExists = !!deal;
      
      if (deal && deal.status === 'REJECTED') {
        return NextResponse.json(
          { error: 'Cannot report already rejected content' },
          { status: 400 }
        );
      }
    } else if (type === 'comment') {
      const comment = await prisma.comment.findUnique({
        where: { id: targetId },
        select: { id: true, status: true }
      });
      targetExists = !!comment;
      
      if (comment && comment.status === 'REMOVED') {
        return NextResponse.json(
          { error: 'Cannot report already removed content' },
          { status: 400 }
        );
      }
    }

    if (!targetExists) {
      return NextResponse.json({ error: 'Content not found' }, { status: 404 });
    }

    // Check if user already reported this content
    const existingReport = await prisma.report.findFirst({
      where: {
        userId: user.id,
        dealId: type === 'deal' ? targetId : null,
        commentId: type === 'comment' ? targetId : null
      }
    });

    if (existingReport) {
      return NextResponse.json(
        { error: 'You have already reported this content' },
        { status: 409 }
      );
    }

    // Create the report
    const report = await prisma.report.create({
      data: {
        type,
        reason,
        description: description || null,
        userId: user.id,
        dealId: type === 'deal' ? targetId : null,
        commentId: type === 'comment' ? targetId : null
      }
    });

    // If it's a comment, also flag it
    if (type === 'comment') {
      await prisma.comment.update({
        where: { id: targetId },
        data: { status: 'FLAGGED' }
      });
    }

    log.info(`Content reported by user ${user.id}`, { 
      reportId: report.id,
      type,
      targetId,
      reason
    });

    return NextResponse.json({ 
      success: true,
      message: 'Report submitted successfully'
    });

  } catch (error) {
    log?.error('Error creating report', { error: error instanceof Error ? error.message : String(error) });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  } finally {
    log?.end(startTime);
  }
}

// GET /api/report - Get user's reports (for user to see their own reports)
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const reports = await prisma.report.findMany({
      where: { userId: user.id },
      include: {
        deal: { select: { id: true, title: true } },
        comment: { select: { id: true, body: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 20
    });

    return NextResponse.json({ reports });

  } catch (error) {
    console.error('Error fetching reports:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
