import { Resend } from 'resend';

// Initialize Resend client
const resend = process.env.RESEND_API_KEY 
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

/**
 * Send email using Resend API
 */
export async function sendEmail(options: EmailOptions): Promise<{
  success: boolean;
  messageId?: string;
  error?: string;
}> {
  // If no Resend API key, log and return success (stub mode)
  if (!resend) {
    console.log('📧 EMAIL STUB (RESEND_API_KEY not set):', {
      to: options.to,
      subject: options.subject,
      from: options.from || 'noreply@morocco-deals.com'
    });
    return {
      success: true,
      messageId: 'stub-' + Date.now()
    };
  }

  try {
    const result = await resend.emails.send({
      from: options.from || 'Morocco Deals <noreply@morocco-deals.com>',
      to: [options.to],
      subject: options.subject,
      html: options.html,
    });

    if (result.error) {
      console.error('Email sending failed:', result.error);
      return {
        success: false,
        error: result.error.message || 'Unknown error'
      };
    }

    console.log('📧 Email sent successfully:', {
      to: options.to,
      subject: options.subject,
      messageId: result.data?.id
    });

    return {
      success: true,
      messageId: result.data?.id
    };
  } catch (error) {
    console.error('Email sending error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Send deal approved email
 */
export async function sendDealApprovedEmail({
  userEmail,
  userName,
  dealTitle,
  dealDescription,
  dealPrice,
  dealOriginalPrice,
  merchantName,
  categoryName,
  dealUrl,
  locale = 'fr'
}: {
  userEmail: string;
  userName: string;
  dealTitle: string;
  dealDescription?: string;
  dealPrice: number;
  dealOriginalPrice?: number;
  merchantName?: string;
  categoryName: string;
  dealUrl: string;
  locale?: string;
}): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const { DealApprovedEmail, renderEmailToHtml } = await import('./templates');
  
  const isRTL = locale === 'ar';
  const subject = isRTL 
    ? `🎉 تمت الموافقة على صفقتك: ${dealTitle}`
    : `🎉 Votre deal a été approuvé : ${dealTitle}`;

  const html = renderEmailToHtml(
    DealApprovedEmail({
      dealTitle,
      dealDescription: dealDescription || '',
      dealPrice,
      dealOriginalPrice,
      merchantName,
      categoryName,
      dealUrl,
      userName,
      locale
    })
  );

  return sendEmail({
    to: userEmail,
    subject,
    html
  });
}

/**
 * Send new comment email
 */
export async function sendNewCommentEmail({
  dealAuthorEmail,
  dealAuthorName,
  dealTitle,
  dealUrl,
  commentAuthor,
  commentContent,
  locale = 'fr'
}: {
  dealAuthorEmail: string;
  dealAuthorName: string;
  dealTitle: string;
  dealUrl: string;
  commentAuthor: string;
  commentContent: string;
  locale?: string;
}): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const { NewCommentEmail, renderEmailToHtml } = await import('./templates');
  
  const isRTL = locale === 'ar';
  const subject = isRTL 
    ? `💬 تعليق جديد على صفقتك: ${dealTitle}`
    : `💬 Nouveau commentaire sur votre deal : ${dealTitle}`;

  const html = renderEmailToHtml(
    NewCommentEmail({
      dealTitle,
      dealUrl,
      commentAuthor,
      commentContent,
      dealAuthor: dealAuthorName,
      locale
    })
  );

  return sendEmail({
    to: dealAuthorEmail,
    subject,
    html
  });
}

/**
 * Send daily digest email
 */
export async function sendDailyDigestEmail({
  userEmail,
  userName,
  alerts,
  locale = 'fr'
}: {
  userEmail: string;
  userName: string;
  alerts: Array<{
    name: string;
    deals: Array<{
      id: string;
      title: string;
      description?: string;
      price: number;
      originalPrice?: number;
      merchantName?: string;
      categoryName: string;
      url: string;
    }>;
  }>;
  locale?: string;
}): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const { DailyDigestEmail, renderEmailToHtml } = await import('./templates');
  
  const isRTL = locale === 'ar';
  const totalDeals = alerts.reduce((sum, alert) => sum + alert.deals.length, 0);
  const subject = isRTL 
    ? `📧 ملخص يومي: ${totalDeals} صفقات جديدة`
    : `📧 Résumé quotidien : ${totalDeals} nouveaux deals`;

  const html = renderEmailToHtml(
    DailyDigestEmail({
      userName,
      alerts,
      locale
    })
  );

  return sendEmail({
    to: userEmail,
    subject,
    html
  });
}

/**
 * Check if email sending is enabled
 */
export function isEmailEnabled(): boolean {
  return !!process.env.RESEND_API_KEY;
}

/**
 * Get email sender info
 */
export function getEmailSenderInfo(): {
  enabled: boolean;
  from: string;
  provider: string;
} {
  return {
    enabled: isEmailEnabled(),
    from: 'Morocco Deals <noreply@morocco-deals.com>',
    provider: 'Resend'
  };
}
