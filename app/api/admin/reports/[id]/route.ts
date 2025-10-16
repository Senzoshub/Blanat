import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { withRequestContext } from "@/lib/log";

const resolveReportSchema = z.object({
  action: z.enum(['resolve', 'dismiss']),
  resolved: z.boolean(),
  moderatorNotes: z.string().optional()
});

// PATCH /api/admin/reports/[id] - Resolve or dismiss a report
export async function PATCH(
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
      log.warn('Unauthorized attempt to resolve report');
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    // Check if user is admin/moderator
    const userProfile = await prisma.user.findUnique({
      where: { id: user.id },
      select: { role: true }
    });

    if (!userProfile || !['MODERATOR', 'ADMIN'].includes(userProfile.role)) {
      log.warn(`User ${user.id} attempted to resolve report without proper role`);
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id: reportId } = await params;
    const body = await request.json();
    const validationResult = resolveReportSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { 
          error: 'Invalid request data',
          details: validationResult.error.errors
        },
        { status: 400 }
      );
    }

    const { action, resolved, moderatorNotes } = validationResult.data;

    // Get the report
    const report = await prisma.report.findUnique({
      where: { id: reportId },
      include: {
        deal: { select: { id: true, title: true, status: true } },
        comment: { select: { id: true, body: true, status: true } }
      }
    });

    if (!report) {
      log.warn(`Attempt to resolve non-existent report ${reportId}`, { userId: user.id });
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }

    if (report.resolvedAt) {
      return NextResponse.json(
        { error: 'Report already resolved' },
        { status: 400 }
      );
    }

    // If resolving, take action on the reported content
    if (action === 'resolve' && resolved) {
      if (report.type === 'deal' && report.deal) {
        // Soft delete the deal
        await prisma.deal.update({
          where: { id: report.deal.id },
          data: { 
            status: 'REJECTED',
            updatedAt: new Date()
          }
        });
        
        log.info(`Deal ${report.deal.id} rejected due to report ${reportId}`, {
          dealTitle: report.deal.title,
          reportReason: report.reason
        });
        
      } else if (report.type === 'comment' && report.comment) {
        // Soft delete the comment
        await prisma.comment.update({
          where: { id: report.comment.id },
          data: { 
            status: 'REMOVED',
            updatedAt: new Date()
          }
        });
        
        log.info(`Comment ${report.comment.id} removed due to report ${reportId}`, {
          reportReason: report.reason
        });
      }
    }

    // Update the report
    const updatedReport = await prisma.report.update({
      where: { id: reportId },
      data: {
        resolvedAt: new Date(),
        resolvedBy: user.id,
        moderatorNotes: moderatorNotes || null,
        updatedAt: new Date()
      }
    });

    log.info(`Report ${reportId} ${action === 'resolve' ? 'resolved' : 'dismissed'} by user ${user.id}`, {
      reportType: report.type,
      reportReason: report.reason,
      action,
      resolved
    });

    return NextResponse.json({ 
      success: true,
      report: updatedReport,
      message: `Report ${action === 'resolve' ? 'resolved' : 'dismissed'} successfully`
    });

  } catch (error) {
    log?.error('Error resolving report', { error: error instanceof Error ? error.message : String(error) });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  } finally {
    log?.end(startTime);
  }
}
