import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { checkRateLimit } from "@/lib/security/rate-limit-middleware";
import { withRequestContext } from "@/lib/log";

const createAlertSchema = z.object({
  name: z.string().min(1).max(100),
  query: z.string().min(1).max(500)
});

// GET /api/alerts - Get user's alerts
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const alerts = await prisma.alert.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ alerts });

  } catch (error) {
    console.error('Error fetching alerts:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/alerts - Create a new alert
export async function POST(request: NextRequest) {
  const startTime = Date.now();
  let log: Awaited<ReturnType<typeof withRequestContext>> | null = null;

  try {
    log = await withRequestContext(request);
    
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      log.warn('Unauthorized attempt to create alert');
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    // Rate limiting
    const { allowed, headers } = await checkRateLimit(
      request,
      'alerts:create',
      user.id
    );
    
    if (!allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429, headers }
      );
    }

    const body = await request.json();
    const validationResult = createAlertSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { 
          error: 'Invalid alert data',
          details: validationResult.error.errors
        },
        { status: 400 }
      );
    }

    const { name, query } = validationResult.data;

    // Check if user already has an alert with this name
    const existingAlert = await prisma.alert.findFirst({
      where: {
        userId: user.id,
        name: name
      }
    });

    if (existingAlert) {
      return NextResponse.json(
        { error: 'You already have an alert with this name' },
        { status: 409 }
      );
    }

    // Create the alert
    const alert = await prisma.alert.create({
      data: {
        name,
        query,
        userId: user.id
      }
    });

    log.info(`Alert created for user ${user.id}`, { 
      alertId: alert.id,
      alertName: name,
      query
    });

    return NextResponse.json({ 
      success: true,
      alert
    });

  } catch (error) {
    log?.error('Error creating alert', { error: error instanceof Error ? error.message : String(error) });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  } finally {
    log?.end(startTime);
  }
}
