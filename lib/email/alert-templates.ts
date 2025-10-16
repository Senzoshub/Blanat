/**
 * Email templates for notifications
 */

interface Deal {
  id: string
  title: string
  price: number | null
  originalPrice: number | null
  merchant?: { name: string } | null
  temperature: number
  url: string
}

/**
 * Generate HTML email for alert notifications
 */
export function generateAlertEmail(
  alertName: string,
  deals: Deal[],
  siteUrl: string,
  locale: 'fr' | 'ar' = 'fr'
): string {
  const isArabic = locale === 'ar'
  const dir = isArabic ? 'rtl' : 'ltr'
  
  const title = isArabic 
    ? `🔔 تنبيه جديد: ${alertName}`
    : `🔔 Nouvelle alerte: ${alertName}`
  
  const intro = isArabic
    ? `لديك ${deals.length} عرض${deals.length > 1 ? ' جديد' : ''} يطابق معايير البحث الخاصة بك:`
    : `Vous avez ${deals.length} nouveau${deals.length > 1 ? 'x' : ''} deal${deals.length > 1 ? 's' : ''} correspondant à vos critères:`
  
  const viewAllText = isArabic ? 'عرض جميع العروض' : 'Voir tous les deals'
  const manageAlertsText = isArabic ? 'إدارة التنبيهات' : 'Gérer mes alertes'

  const dealsHtml = deals.slice(0, 5).map(deal => {
    const discount = deal.originalPrice && deal.price
      ? Math.round(((deal.originalPrice - deal.price) / deal.originalPrice) * 100)
      : 0
    
    const tempEmoji = deal.temperature >= 300 ? '🔥🔥🔥' : deal.temperature >= 200 ? '🔥🔥' : deal.temperature >= 100 ? '🔥' : '🌡️'
    
    return `
      <tr>
        <td style="padding: 20px; background: #ffffff; border-bottom: 1px solid #e5e7eb;">
          <table width="100%">
            <tr>
              <td>
                <h3 style="margin: 0 0 10px 0; font-size: 18px; color: #111827;">
                  ${deal.title}
                </h3>
                ${deal.merchant ? `
                  <p style="margin: 5px 0; color: #6b7280; font-size: 14px;">
                    🏪 ${deal.merchant.name}
                  </p>
                ` : ''}
                <div style="margin-top: 10px;">
                  ${deal.price !== null ? `
                    <span style="font-size: 24px; font-weight: bold; color: #059669;">
                      ${deal.price.toFixed(2)} MAD
                    </span>
                    ${deal.originalPrice && deal.originalPrice > deal.price ? `
                      <span style="text-decoration: line-through; color: #9ca3af; margin-left: 10px;">
                        ${deal.originalPrice.toFixed(2)} MAD
                      </span>
                      <span style="background: #dc2626; color: white; padding: 2px 8px; border-radius: 4px; margin-left: 10px; font-size: 12px;">
                        -${discount}%
                      </span>
                    ` : ''}
                  ` : ''}
                  <span style="margin-left: 15px; color: #f59e0b;">
                    ${tempEmoji} ${deal.temperature}°
                  </span>
                </div>
              </td>
              <td style="text-align: right; vertical-align: middle;">
                <a href="${siteUrl}/${locale}/deals/${deal.id}" 
                   style="display: inline-block; padding: 10px 20px; background: #059669; color: white; text-decoration: none; border-radius: 6px; font-weight: 500;">
                  ${isArabic ? 'عرض التفاصيل' : 'Voir le deal'}
                </a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    `
  }).join('')

  return `
<!DOCTYPE html>
<html lang="${locale}" dir="${dir}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
</head>
<body style="margin: 0; padding: 0; font-family: system-ui, -apple-system, sans-serif; background-color: #f3f4f6;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #059669 0%, #047857 100%); padding: 30px; text-align: center;">
              <h1 style="margin: 0; color: white; font-size: 28px;">
                🔥 Morocco Deals
              </h1>
              <p style="margin: 10px 0 0 0; color: #d1fae5; font-size: 16px;">
                ${title}
              </p>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 30px 20px 20px 20px; background: #f9fafb;">
              <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px;">
                ${intro}
              </p>
            </td>
          </tr>
          
          <!-- Deals -->
          ${dealsHtml}
          
          <!-- Footer -->
          <tr>
            <td style="padding: 30px 20px; background: #f9fafb; text-align: center;">
              <a href="${siteUrl}/${locale}/hot" 
                 style="display: inline-block; margin: 0 10px 15px 10px; padding: 12px 24px; background: #059669; color: white; text-decoration: none; border-radius: 6px; font-weight: 500;">
                ${viewAllText}
              </a>
              <br>
              <a href="${siteUrl}/${locale}/account#alerts" 
                 style="color: #6b7280; text-decoration: underline; font-size: 14px;">
                ${manageAlertsText}
              </a>
              <p style="margin: 20px 0 0 0; color: #9ca3af; font-size: 12px;">
                © 2025 Morocco Deals. ${isArabic ? 'جميع الحقوق محفوظة.' : 'Tous droits réservés.'}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim()
}

/**
 * Generate plain text version of alert email
 */
export function generateAlertEmailText(
  alertName: string,
  deals: Deal[],
  siteUrl: string,
  locale: 'fr' | 'ar' = 'fr'
): string {
  const isArabic = locale === 'ar'
  
  const title = isArabic 
    ? `تنبيه جديد: ${alertName}`
    : `Nouvelle alerte: ${alertName}`
  
  const intro = isArabic
    ? `لديك ${deals.length} عرض جديد يطابق معايير البحث:`
    : `Vous avez ${deals.length} nouveau${deals.length > 1 ? 'x' : ''} deal${deals.length > 1 ? 's' : ''}:`
  
  const dealsText = deals.slice(0, 5).map((deal, i) => {
    const price = deal.price !== null ? `${deal.price.toFixed(2)} MAD` : ''
    const merchant = deal.merchant ? `🏪 ${deal.merchant.name}` : ''
    const temp = `${deal.temperature}°`
    
    return `
${i + 1}. ${deal.title}
   ${merchant}
   ${price} ${temp}
   ${siteUrl}/${locale}/deals/${deal.id}
    `.trim()
  }).join('\n\n')

  return `
${title}

${intro}

${dealsText}

---
${isArabic ? 'عرض جميع العروض' : 'Voir tous les deals'}: ${siteUrl}/${locale}/hot
${isArabic ? 'إدارة التنبيهات' : 'Gérer mes alertes'}: ${siteUrl}/${locale}/account#alerts

© 2025 Morocco Deals
  `.trim()
}

