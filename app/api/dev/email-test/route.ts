import { NextRequest, NextResponse } from 'next/server';
import { sendDealApprovedEmail, sendNewCommentEmail, sendDailyDigestEmail } from '@/lib/email/sender';

// Development-only email testing endpoint
export async function POST(request: NextRequest) {
  // Only allow in development
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 403 });
  }

  try {
    const { type, testData } = await request.json();

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

    switch (type) {
      case 'deal-approved':
        await sendDealApprovedEmail({
          userEmail: 'test@example.com',
          userName: 'Test User',
          dealTitle: 'iPhone 15 Pro Max - Offre exceptionnelle',
          dealDescription: 'Découvrez le nouveau iPhone 15 Pro Max avec une réduction incroyable. Livraison gratuite partout au Maroc.',
          dealPrice: 8999,
          dealOriginalPrice: 12999,
          merchantName: 'ElectroStore',
          categoryName: 'Électronique',
          dealUrl: `${siteUrl}/fr/deal/test-deal-id`,
          locale: 'fr'
        });
        break;

      case 'new-comment':
        await sendNewCommentEmail({
          dealAuthorEmail: 'author@example.com',
          dealAuthorName: 'Deal Author',
          dealTitle: 'MacBook Air M2 - Prix imbattable',
          dealUrl: `${siteUrl}/fr/deal/test-deal-id`,
          commentAuthor: 'Commenter User',
          commentContent: 'Superbe offre ! Je viens de commander, merci pour le partage. La livraison était très rapide.',
          locale: 'fr'
        });
        break;

      case 'daily-digest':
        await sendDailyDigestEmail({
          userEmail: 'user@example.com',
          userName: 'Alert User',
          alerts: [
            {
              name: 'Électronique',
              deals: [
                {
                  id: 'deal-1',
                  title: 'Samsung Galaxy S24 Ultra',
                  description: 'Le dernier flagship Samsung avec toutes les fonctionnalités premium.',
                  price: 8999,
                  originalPrice: 11999,
                  merchantName: 'TechStore',
                  categoryName: 'Smartphones',
                  url: `${siteUrl}/fr/deal/deal-1`
                },
                {
                  id: 'deal-2',
                  title: 'MacBook Pro 14" M3',
                  description: 'Performance exceptionnelle pour les professionnels.',
                  price: 15999,
                  originalPrice: 18999,
                  merchantName: 'Apple Store',
                  categoryName: 'Ordinateurs',
                  url: `${siteUrl}/fr/deal/deal-2`
                }
              ]
            },
            {
              name: 'Mode',
              deals: [
                {
                  id: 'deal-3',
                  title: 'Nike Air Max 270',
                  description: 'Chaussures de sport confortables et stylées.',
                  price: 899,
                  originalPrice: 1299,
                  merchantName: 'SportStore',
                  categoryName: 'Chaussures',
                  url: `${siteUrl}/fr/deal/deal-3`
                }
              ]
            }
          ],
          locale: 'fr'
        });
        break;

      default:
        return NextResponse.json({ error: 'Invalid email type' }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: `Test email "${type}" sent successfully`,
      emailEnabled: !!process.env.RESEND_API_KEY
    });

  } catch (error) {
    console.error('Email test error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// GET endpoint to show available test types
export async function GET() {
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json({ error: 'Not available in production' }, { status: 403 });
  }

  return NextResponse.json({
    availableTests: [
      {
        type: 'deal-approved',
        description: 'Test deal approval email'
      },
      {
        type: 'new-comment',
        description: 'Test new comment notification email'
      },
      {
        type: 'daily-digest',
        description: 'Test daily digest email'
      }
    ],
    usage: 'POST to /api/dev/email-test with { "type": "deal-approved|new-comment|daily-digest" }',
    emailEnabled: !!process.env.RESEND_API_KEY
  });
}
