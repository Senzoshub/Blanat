import { prisma } from '@/lib/prisma';

export type KarmaEvent = 
  | { type: 'deal_approved'; authorId: string }
  | { type: 'deal_vote'; dealId: string; delta: number }
  | { type: 'comment_vote'; commentId: string; delta: number }
  | { type: 'comment_created'; authorId: string };

export type BadgeLevel = 'New' | 'Contributor' | 'Hot' | 'Legend';

// Karma calculation rules
const KARMA_RULES = {
  deal_approved: +5,
  upvote_received: +1,
  downvote_received: -1,
  comment_created: 0, // Comments don't give karma by default
} as const;

// Badge thresholds
const BADGE_THRESHOLDS = {
  New: 0,
  Contributor: 100,
  Hot: 500,
  Legend: 2000,
} as const;

/**
 * Get badge level based on karma
 */
export function getBadgeLevel(karma: number): BadgeLevel {
  if (karma >= BADGE_THRESHOLDS.Legend) return 'Legend';
  if (karma >= BADGE_THRESHOLDS.Hot) return 'Hot';
  if (karma >= BADGE_THRESHOLDS.Contributor) return 'Contributor';
  return 'New';
}

/**
 * Get badge color based on level
 */
export function getBadgeColor(level: BadgeLevel): string {
  switch (level) {
    case 'New':
      return 'bg-gray-100 text-gray-600 border-gray-200';
    case 'Contributor':
      return 'bg-blue-100 text-blue-600 border-blue-200';
    case 'Hot':
      return 'bg-orange-100 text-orange-600 border-orange-200';
    case 'Legend':
      return 'bg-purple-100 text-purple-600 border-purple-200';
    default:
      return 'bg-gray-100 text-gray-600 border-gray-200';
  }
}

/**
 * Get badge emoji based on level
 */
export function getBadgeEmoji(level: BadgeLevel): string {
  switch (level) {
    case 'New':
      return '🆕';
    case 'Contributor':
      return '⭐';
    case 'Hot':
      return '🔥';
    case 'Legend':
      return '👑';
    default:
      return '🆕';
  }
}

/**
 * Get badge display name based on level and locale
 */
export function getBadgeDisplayName(level: BadgeLevel, locale: string = 'fr'): string {
  const names = {
    New: { fr: 'Nouveau', ar: 'جديد' },
    Contributor: { fr: 'Contributeur', ar: 'مساهم' },
    Hot: { fr: 'Hot', ar: 'ساخن' },
    Legend: { fr: 'Légende', ar: 'أسطورة' },
  };
  
  return names[level][locale as keyof typeof names.New] || names[level].fr;
}

/**
 * Add karma to a user (server function)
 */
export async function addKarma(userId: string, amount: number, reason: string): Promise<void> {
  if (amount === 0) return;

  try {
    // Get current karma
    const user = await prisma.userProfile.findUnique({
      where: { userId },
      select: { karma: true }
    });

    const currentKarma = user?.karma || 0;
    const newKarma = Math.max(0, currentKarma + amount); // Floor at 0

    // Update karma
    await prisma.userProfile.upsert({
      where: { userId },
      update: { 
        karma: newKarma,
        updatedAt: new Date()
      },
      create: {
        userId,
        karma: newKarma,
        displayName: null,
        avatarUrl: null,
        bio: null,
        location: null,
        website: null,
        twitter: null,
        github: null,
        linkedin: null,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    // Log karma change
    await prisma.karmaLog.create({
      data: {
        userId,
        amount,
        reason,
        previousKarma: currentKarma,
        newKarma,
        createdAt: new Date()
      }
    });

    console.log(`Karma updated for user ${userId}: ${currentKarma} → ${newKarma} (${amount > 0 ? '+' : ''}${amount}) - ${reason}`);
  } catch (error) {
    console.error('Error updating karma:', error);
    throw new Error('Failed to update karma');
  }
}

/**
 * Handle karma events (server function)
 */
export async function handleKarmaEvent(event: KarmaEvent): Promise<void> {
  try {
    switch (event.type) {
      case 'deal_approved': {
        await addKarma(event.authorId, KARMA_RULES.deal_approved, 'Deal approuvé');
        break;
      }

      case 'deal_vote': {
        const deal = await prisma.deal.findUnique({
          where: { id: event.dealId },
          select: { authorId: true }
        });

        if (!deal) {
          console.warn(`Deal ${event.dealId} not found for karma update`);
          return;
        }

        const karmaAmount = event.delta > 0 ? KARMA_RULES.upvote_received : KARMA_RULES.downvote_received;
        await addKarma(deal.authorId, karmaAmount, `Vote sur deal (${event.delta > 0 ? 'up' : 'down'})`);
        break;
      }

      case 'comment_vote': {
        const comment = await prisma.comment.findUnique({
          where: { id: event.commentId },
          select: { userId: true }
        });

        if (!comment) {
          console.warn(`Comment ${event.commentId} not found for karma update`);
          return;
        }

        const karmaAmount = event.delta > 0 ? KARMA_RULES.upvote_received : KARMA_RULES.downvote_received;
        await addKarma(comment.userId, karmaAmount, `Vote sur commentaire (${event.delta > 0 ? 'up' : 'down'})`);
        break;
      }

      case 'comment_created': {
        // Comments don't give karma by default, but we can track them
        console.log(`Comment created by user ${event.authorId} (no karma awarded)`);
        break;
      }

      default:
        console.warn('Unknown karma event type:', event);
    }
  } catch (error) {
    console.error('Error handling karma event:', error);
    // Don't throw - karma updates shouldn't break the main flow
  }
}

/**
 * Get user karma and stats (server function)
 */
export async function getUserKarmaStats(userId: string): Promise<{
  karma: number;
  badge: BadgeLevel;
  dealsCount: number;
  commentsCount: number;
  totalUpvotes: number;
  totalDownvotes: number;
  recentActivity: Array<{
    type: 'deal' | 'comment';
    id: string;
    title: string;
    createdAt: Date;
    score: number;
  }>;
}> {
  try {
    // Get user karma
    const user = await prisma.userProfile.findUnique({
      where: { userId },
      select: { karma: true }
    });

    const karma = user?.karma || 0;
    const badge = getBadgeLevel(karma);

    // Get deals count and votes
    const [dealsCount, commentsCount] = await Promise.all([
      prisma.deal.count({
        where: { authorId: userId, status: 'APPROVED' }
      }),
      prisma.comment.count({
        where: { userId, status: 'OK' }
      })
    ]);

    // Get total votes received
    const [dealVotes, commentVotes] = await Promise.all([
      prisma.vote.aggregate({
        where: {
          deal: { authorId: userId }
        },
        _sum: { delta: true },
        _count: { delta: true }
      }),
      prisma.vote.aggregate({
        where: {
          comment: { userId }
        },
        _sum: { delta: true },
        _count: { delta: true }
      })
    ]);

    const totalUpvotes = (dealVotes._sum.delta || 0) + (commentVotes._sum.delta || 0);
    const totalDownvotes = (dealVotes._count.delta || 0) + (commentVotes._count.delta || 0) - totalUpvotes;

    // Get recent activity (last 10 items)
    const [recentDeals, recentComments] = await Promise.all([
      prisma.deal.findMany({
        where: { authorId: userId, status: 'APPROVED' },
        select: {
          id: true,
          title: true,
          createdAt: true,
          temperature: true
        },
        orderBy: { createdAt: 'desc' },
        take: 5
      }),
      prisma.comment.findMany({
        where: { userId, status: 'OK' },
        select: {
          id: true,
          body: true,
          createdAt: true,
          score: true
        },
        orderBy: { createdAt: 'desc' },
        take: 5
      })
    ]);

    const recentActivity = [
      ...recentDeals.map(deal => ({
        type: 'deal' as const,
        id: deal.id,
        title: deal.title,
        createdAt: deal.createdAt,
        score: deal.temperature
      })),
      ...recentComments.map(comment => ({
        type: 'comment' as const,
        id: comment.id,
        title: comment.body.substring(0, 50) + (comment.body.length > 50 ? '...' : ''),
        createdAt: comment.createdAt,
        score: comment.score
      }))
    ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 10);

    return {
      karma,
      badge,
      dealsCount,
      commentsCount,
      totalUpvotes: Math.max(0, totalUpvotes),
      totalDownvotes: Math.max(0, totalDownvotes),
      recentActivity
    };
  } catch (error) {
    console.error('Error getting user karma stats:', error);
    throw new Error('Failed to get karma stats');
  }
}

/**
 * Get karma leaderboard (server function)
 */
export async function getKarmaLeaderboard(limit: number = 10): Promise<Array<{
  userId: string;
  displayName: string | null;
  karma: number;
  badge: BadgeLevel;
  dealsCount: number;
  commentsCount: number;
}>> {
  try {
    const users = await prisma.userProfile.findMany({
      select: {
        userId: true,
        displayName: true,
        karma: true,
        user: {
          select: {
            deals: {
              where: { status: 'APPROVED' },
              select: { id: true }
            },
            comments: {
              where: { status: 'OK' },
              select: { id: true }
            }
          }
        }
      },
      orderBy: { karma: 'desc' },
      take: limit
    });

    return users.map(user => ({
      userId: user.userId,
      displayName: user.displayName,
      karma: user.karma,
      badge: getBadgeLevel(user.karma),
      dealsCount: user.user.deals.length,
      commentsCount: user.user.comments.length
    }));
  } catch (error) {
    console.error('Error getting karma leaderboard:', error);
    throw new Error('Failed to get karma leaderboard');
  }
}
