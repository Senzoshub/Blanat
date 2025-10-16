import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { checkRateLimit } from "@/lib/security/rate-limit-middleware";
import { withRequestContext } from "@/lib/log";
import { handleKarmaEvent } from "@/lib/karma";

const voteSchema = z.object({
  delta: z.union([z.literal(1), z.literal(-1)])
});

// POST /api/comments/[id]/vote - Vote on a comment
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

    // Rate limiting for voting
    const { allowed, headers } = await checkRateLimit(
      request,
      'comments:vote',
      user.id
    );
    
    if (!allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429, headers }
      );
    }

    const body = await request.json();
    const validationResult = voteSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { 
          error: 'Invalid vote data',
          details: validationResult.error.errors
        },
        { status: 400 }
      );
    }

    const { delta } = validationResult.data;

    // Get the comment and existing vote
    const [comment, existingVote] = await Promise.all([
      prisma.comment.findUnique({
        where: { id: commentId },
        select: { 
          id: true, 
          status: true, 
          userId: true,
          body: true,
          score: true
        }
      }),
      prisma.vote.findUnique({
        where: {
          commentId_userId: {
            commentId,
            userId: user.id
          }
        }
      })
    ]);

    if (!comment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    }

    if (comment.status === 'REMOVED') {
      return NextResponse.json({ error: 'Cannot vote on removed comment' }, { status: 400 });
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
          commentId,
          userId: user.id,
          delta
        }
      });
      voteDelta = delta;
    }

    // Recalculate comment score
    const updatedVotes = await prisma.vote.findMany({
      where: { commentId }
    });

    const newScore = updatedVotes.reduce((sum, vote) => sum + vote.delta, 0);

    // Update comment with new score
    await prisma.comment.update({
      where: { id: commentId },
      data: {
        score: newScore,
        updatedAt: new Date()
      }
    });

    // Update karma for the comment author if vote changed
    if (voteDelta !== 0) {
      await handleKarmaEvent({
        type: 'comment_vote',
        commentId,
        delta: voteDelta
      });
    }

    // Log successful vote
    log = await withRequestContext('comment_vote.created', {
      commentId,
      userId: user.id,
      delta,
      voteDelta,
      newScore,
      processingTime: Date.now() - startTime
    });

    return NextResponse.json({
      success: true,
      comment: {
        id: commentId,
        score: newScore,
        userVote: newVote?.delta || null
      }
    });

  } catch (error) {
    console.error('Error processing comment vote:', error);
    
    if (log) {
      await log.error('comment_vote.failed', error);
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET /api/comments/[id]/vote - Get vote stats for a comment
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: commentId } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Get comment with votes
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: { 
        id: true, 
        score: true, 
        status: true,
        votes: {
          select: { delta: true }
        }
      }
    });

    if (!comment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    }

    // Calculate current stats
    const ups = comment.votes.filter(v => v.delta > 0).length;
    const downs = comment.votes.filter(v => v.delta < 0).length;
    const totalVotes = ups + downs;

    // Get user's vote if authenticated
    let userVote = null;
    if (user) {
      const userVoteRecord = await prisma.vote.findUnique({
        where: {
          commentId_userId: {
            commentId,
            userId: user.id
          }
        }
      });
      userVote = userVoteRecord?.delta || null;
    }

    return NextResponse.json({
      commentId,
      score: comment.score,
      ups,
      downs,
      userVote,
      totalVotes
    });

  } catch (error) {
    console.error('Error fetching comment vote stats:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
