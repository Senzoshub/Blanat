import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { reportSchema } from "@/lib/validators";
import { checkRateLimit } from "@/lib/security/rate-limit-middleware";
import { withRequestContext } from "@/lib/log";

// POST /api/comments/[id]/flag - Flag a comment
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const startTime = Date.now();
  let log: Awaited<ReturnType<typeof withRequestContext>> | null = null;

  try {
    const { id: commentId } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    // Rate limiting for flagging
    const { allowed, headers } = await checkRateLimit(
      request,
      'comments:flag',
      user.id
    );
    
    if (!allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429, headers }
      );
    }

    const body = await request.json();
    const validationResult = reportSchema.safeParse({
      ...body,
      commentId
    });

    if (!validationResult.success) {
      return NextResponse.json(
        { 
          error: 'Invalid flag data',
          details: validationResult.error.errors
        },
        { status: 400 }
      );
    }

    const { reason } = validationResult.data;

    // Verify the comment exists
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      include: {
        deal: { select: { id: true, title: true } }
      }
    });

    if (!comment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    }

    // Check if user has already flagged this comment
    const existingReport = await prisma.report.findFirst({
      where: {
        commentId,
        userId: user.id,
        status: 'OPEN'
      }
    });

    if (existingReport) {
      return NextResponse.json(
        { error: 'You have already flagged this comment' },
        { status: 409 }
      );
    }

    // Create the report
    const report = await prisma.report.create({
      data: {
        reason,
        commentId,
        userId: user.id,
        status: 'OPEN'
      }
    });

    // Update comment status to FLAGGED
    const updatedComment = await prisma.comment.update({
      where: { id: commentId },
      data: { status: 'FLAGGED' },
      include: {
        user: {
          include: { profile: true }
        }
      }
    });

    // Log successful flagging
    log = await withRequestContext('comment.flagged', {
      commentId,
      dealId: comment.deal.id,
      userId: user.id,
      reason,
      reportId: report.id,
      processingTime: Date.now() - startTime
    });

    return NextResponse.json({ 
      success: true,
      comment: {
        id: updatedComment.id,
        status: updatedComment.status
      }
    });

  } catch (error) {
    console.error('Error flagging comment:', error);
    
    if (log) {
      await log.error('comment.flagging_failed', error);
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/comments/[id]/flag - Remove flag (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: commentId } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    // Check if user is admin/moderator (this would need to be implemented based on your auth system)
    // For now, we'll allow any authenticated user to remove flags
    // In production, you'd check user roles here

    // Update comment status back to OK
    const updatedComment = await prisma.comment.update({
      where: { id: commentId },
      data: { status: 'OK' }
    });

    // Mark all reports for this comment as resolved
    await prisma.report.updateMany({
      where: {
        commentId,
        status: 'OPEN'
      },
      data: {
        status: 'RESOLVED'
      }
    });

    return NextResponse.json({ 
      success: true,
      comment: {
        id: updatedComment.id,
        status: updatedComment.status
      }
    });

  } catch (error) {
    console.error('Error removing flag:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}