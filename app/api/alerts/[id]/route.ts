import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { withRequestContext } from "@/lib/log";

// DELETE /api/alerts/[id] - Delete an alert
export async function DELETE(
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
      log.warn('Unauthorized attempt to delete alert');
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { id: alertId } = await params;

    // Get the alert and verify ownership
    const alert = await prisma.alert.findUnique({
      where: { id: alertId },
      select: { 
        id: true, 
        name: true,
        userId: true
      }
    });

    if (!alert) {
      log.warn(`Attempt to delete non-existent alert ${alertId}`, { userId: user.id });
      return NextResponse.json({ error: 'Alert not found' }, { status: 404 });
    }

    if (alert.userId !== user.id) {
      log.warn(`User ${user.id} attempted to delete alert ${alertId} owned by ${alert.userId}`);
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Delete the alert
    await prisma.alert.delete({
      where: { id: alertId }
    });

    log.info(`Alert ${alertId} deleted by user ${user.id}`, { 
      alertName: alert.name
    });

    return NextResponse.json({ 
      success: true,
      message: 'Alert deleted successfully'
    });

  } catch (error) {
    log?.error('Error deleting alert', { error: error instanceof Error ? error.message : String(error) });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  } finally {
    log?.end(startTime);
  }
}

// PATCH /api/alerts/[id] - Toggle alert active status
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
      log.warn('Unauthorized attempt to toggle alert');
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { id: alertId } = await params;

    // Get the alert and verify ownership
    const alert = await prisma.alert.findUnique({
      where: { id: alertId },
      select: { 
        id: true, 
        name: true,
        isActive: true,
        userId: true
      }
    });

    if (!alert) {
      log.warn(`Attempt to toggle non-existent alert ${alertId}`, { userId: user.id });
      return NextResponse.json({ error: 'Alert not found' }, { status: 404 });
    }

    if (alert.userId !== user.id) {
      log.warn(`User ${user.id} attempted to toggle alert ${alertId} owned by ${alert.userId}`);
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Toggle the alert status
    const updatedAlert = await prisma.alert.update({
      where: { id: alertId },
      data: { 
        isActive: !alert.isActive,
        updatedAt: new Date()
      }
    });

    log.info(`Alert ${alertId} toggled by user ${user.id}`, { 
      alertName: alert.name,
      newStatus: updatedAlert.isActive
    });

    return NextResponse.json({ 
      success: true,
      alert: updatedAlert
    });

  } catch (error) {
    log?.error('Error toggling alert', { error: error instanceof Error ? error.message : String(error) });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  } finally {
    log?.end(startTime);
  }
}
