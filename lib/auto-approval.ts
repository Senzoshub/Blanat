import { prisma } from '@/lib/prisma';
import { isUrlBlacklisted } from '@/lib/links/blacklist';

/**
 * Check if a deal should be auto-approved based on karma and content
 */
export async function shouldAutoApproveDeal(dealId: string): Promise<{
  shouldApprove: boolean;
  reason: string;
}> {
  try {
    // Get the deal with author information
    const deal = await prisma.deal.findUnique({
      where: { id: dealId },
      include: {
        user: {
          include: { profile: true }
        }
      }
    });

    if (!deal) {
      return {
        shouldApprove: false,
        reason: 'Deal not found'
      };
    }

    // Check if deal is already processed
    if (deal.status !== 'PENDING') {
      return {
        shouldApprove: false,
        reason: 'Deal already processed'
      };
    }

    const authorKarma = deal.user.profile?.karma || 0;

    // Rule 1: Author must have at least 500 karma
    if (authorKarma < 500) {
      return {
        shouldApprove: false,
        reason: `Author karma (${authorKarma}) below threshold (500)`
      };
    }

    // Rule 2: No blacklisted links
    if (isUrlBlacklisted(deal.link)) {
      return {
        shouldApprove: false,
        reason: 'Deal link is blacklisted'
      };
    }

    // Rule 3: Check for suspicious patterns in title/description
    const suspiciousPatterns = [
      /free money/i,
      /get rich quick/i,
      /guaranteed profit/i,
      /no risk/i,
      /limited time/i,
      /act now/i,
      /click here/i,
      /congratulations/i,
      /you have won/i,
      /claim your/i
    ];

    const titleDescription = `${deal.title} ${deal.description}`.toLowerCase();
    
    for (const pattern of suspiciousPatterns) {
      if (pattern.test(titleDescription)) {
        return {
          shouldApprove: false,
          reason: 'Content contains suspicious patterns'
        };
      }
    }

    // Rule 4: Check for excessive capitalization or special characters
    const excessiveCaps = (deal.title.match(/[A-Z]/g) || []).length / deal.title.length;
    if (excessiveCaps > 0.5) {
      return {
        shouldApprove: false,
        reason: 'Title contains excessive capitalization'
      };
    }

    // Rule 5: Check for multiple exclamation marks
    const exclamationCount = (deal.title.match(/!/g) || []).length;
    if (exclamationCount > 2) {
      return {
        shouldApprove: false,
        reason: 'Title contains too many exclamation marks'
      };
    }

    // Rule 6: Check for suspicious price patterns
    if (deal.originalMAD && deal.originalMAD > 0) {
      const discountPercent = ((deal.originalMAD - deal.priceMAD) / deal.originalMAD) * 100;
      if (discountPercent > 90) {
        return {
          shouldApprove: false,
          reason: 'Suspicious discount percentage (>90%)'
        };
      }
    }

    // Rule 7: Check for minimum content quality
    if (deal.title.length < 10 || deal.description.length < 20) {
      return {
        shouldApprove: false,
        reason: 'Content too short'
      };
    }

    // All checks passed
    return {
      shouldApprove: true,
      reason: `Author karma (${authorKarma}) meets threshold and content passes all safety checks`
    };

  } catch (error) {
    console.error('Error checking auto-approval:', error);
    return {
      shouldApprove: false,
      reason: 'Error during auto-approval check'
    };
  }
}

/**
 * Auto-approve a deal if it meets all criteria
 */
export async function autoApproveDeal(dealId: string): Promise<{
  approved: boolean;
  reason: string;
}> {
  try {
    const { shouldApprove, reason } = await shouldAutoApproveDeal(dealId);

    if (!shouldApprove) {
      return {
        approved: false,
        reason
      };
    }

    // Auto-approve the deal
    await prisma.deal.update({
      where: { id: dealId },
      data: { 
        status: 'APPROVED',
        updatedAt: new Date()
      }
    });

    // Award karma to the author
    const deal = await prisma.deal.findUnique({
      where: { id: dealId },
      select: { userId: true }
    });

    if (deal) {
      // Import karma functions
      const { handleKarmaEvent } = await import('@/lib/karma');
      await handleKarmaEvent({
        type: 'deal_approved',
        authorId: deal.userId
      });
    }

    console.log(`Deal ${dealId} auto-approved: ${reason}`);

    return {
      approved: true,
      reason: `Auto-approved: ${reason}`
    };

  } catch (error) {
    console.error('Error auto-approving deal:', error);
    return {
      approved: false,
      reason: 'Error during auto-approval'
    };
  }
}

/**
 * Check all pending deals for auto-approval (for batch processing)
 */
export async function processPendingDealsForAutoApproval(): Promise<{
  processed: number;
  approved: number;
  results: Array<{
    dealId: string;
    approved: boolean;
    reason: string;
  }>;
}> {
  try {
    // Get all pending deals
    const pendingDeals = await prisma.deal.findMany({
      where: { status: 'PENDING' },
      select: { id: true }
    });

    const results = [];
    let approvedCount = 0;

    for (const deal of pendingDeals) {
      const result = await autoApproveDeal(deal.id);
      results.push({
        dealId: deal.id,
        approved: result.approved,
        reason: result.reason
      });

      if (result.approved) {
        approvedCount++;
      }
    }

    console.log(`Auto-approval batch complete: ${approvedCount}/${pendingDeals.length} deals approved`);

    return {
      processed: pendingDeals.length,
      approved: approvedCount,
      results
    };

  } catch (error) {
    console.error('Error processing pending deals for auto-approval:', error);
    return {
      processed: 0,
      approved: 0,
      results: []
    };
  }
}
