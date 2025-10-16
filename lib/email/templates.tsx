import React from 'react';

// Base email template wrapper
interface EmailTemplateProps {
  title: string;
  children: React.ReactNode;
  locale?: string;
}

export function EmailTemplate({ title, children, locale = 'fr' }: EmailTemplateProps) {
  const isRTL = locale === 'ar';
  
  return (
    <html dir={isRTL ? 'rtl' : 'ltr'} lang={locale}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>{title}</title>
        <style>{`
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8f9fa;
          }
          .container {
            background: white;
            border-radius: 8px;
            padding: 30px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 2px solid #667eea;
          }
          .logo {
            font-size: 24px;
            font-weight: bold;
            color: #667eea;
            margin-bottom: 10px;
          }
          .content {
            margin-bottom: 30px;
          }
          .button {
            display: inline-block;
            padding: 12px 24px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            text-decoration: none;
            border-radius: 6px;
            font-weight: bold;
            margin: 20px 0;
          }
          .footer {
            text-align: center;
            padding-top: 20px;
            border-top: 1px solid #eee;
            color: #666;
            font-size: 14px;
          }
          .deal-card {
            border: 1px solid #eee;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
            background: #f8f9fa;
          }
          .deal-title {
            font-size: 18px;
            font-weight: bold;
            margin-bottom: 10px;
            color: #333;
          }
          .deal-price {
            font-size: 20px;
            font-weight: bold;
            color: #667eea;
            margin-bottom: 5px;
          }
          .deal-merchant {
            color: #666;
            margin-bottom: 10px;
          }
          .deal-description {
            color: #555;
            line-height: 1.5;
          }
          .alert-list {
            list-style: none;
            padding: 0;
          }
          .alert-item {
            background: #f8f9fa;
            border-left: 4px solid #667eea;
            padding: 15px;
            margin: 10px 0;
            border-radius: 4px;
          }
          .comment {
            background: #f8f9fa;
            border-radius: 8px;
            padding: 15px;
            margin: 15px 0;
            border-left: 4px solid #667eea;
          }
          .comment-author {
            font-weight: bold;
            margin-bottom: 5px;
          }
          .comment-content {
            color: #555;
            line-height: 1.5;
          }
        `}</style>
      </head>
      <body>
        <div className="container">
          <div className="header">
            <div className="logo">🇲🇦 Morocco Deals</div>
          </div>
          <div className="content">
            {children}
          </div>
          <div className="footer">
            <p>
              {isRTL 
                ? 'تم إرسال هذا البريد الإلكتروني من Morocco Deals'
                : 'Cet email a été envoyé par Morocco Deals'
              }
            </p>
            <p>
              {isRTL 
                ? 'إذا كنت لا تريد تلقي هذه الرسائل، يمكنك إلغاء الاشتراك من إعدادات حسابك.'
                : 'Si vous ne souhaitez plus recevoir ces emails, vous pouvez vous désabonner dans les paramètres de votre compte.'
              }
            </p>
          </div>
        </div>
      </body>
    </html>
  );
}

// Deal Approved Email Template
interface DealApprovedEmailProps {
  dealTitle: string;
  dealDescription: string;
  dealPrice: number;
  dealOriginalPrice?: number;
  merchantName?: string;
  categoryName: string;
  dealUrl: string;
  userName: string;
  locale?: string;
}

export function DealApprovedEmail({
  dealTitle,
  dealDescription,
  dealPrice,
  dealOriginalPrice,
  merchantName,
  categoryName,
  dealUrl,
  userName,
  locale = 'fr'
}: DealApprovedEmailProps) {
  const isRTL = locale === 'ar';
  const discount = dealOriginalPrice 
    ? Math.round(((dealOriginalPrice - dealPrice) / dealOriginalPrice) * 100)
    : 0;

  return (
    <EmailTemplate 
      title={isRTL ? 'تمت الموافقة على صفقتك' : 'Votre deal a été approuvé !'} 
      locale={locale}
    >
      <h1 style={{ color: '#667eea', marginBottom: '20px' }}>
        {isRTL ? '🎉 تمت الموافقة على صفقتك!' : '🎉 Votre deal a été approuvé !'}
      </h1>
      
      <p>
        {isRTL 
          ? `مرحباً ${userName}،`
          : `Bonjour ${userName},`
        }
      </p>
      
      <p>
        {isRTL 
          ? 'نحن سعداء لإعلامك بأن صفقتك قد تمت الموافقة عليها وهي الآن مرئية للجميع على منصتنا.'
          : 'Nous sommes ravis de vous informer que votre deal a été approuvé et est maintenant visible par tous sur notre plateforme.'
        }
      </p>

      <div className="deal-card">
        <div className="deal-title">{dealTitle}</div>
        {merchantName && <div className="deal-merchant">🏪 {merchantName}</div>}
        <div className="deal-price">
          {dealPrice} MAD
          {dealOriginalPrice && (
            <span style={{ color: '#666', textDecoration: 'line-through', marginLeft: '10px' }}>
              {dealOriginalPrice} MAD
            </span>
          )}
          {discount > 0 && (
            <span style={{ color: '#ff6b6b', marginLeft: '10px' }}>
              (-{discount}%)
            </span>
          )}
        </div>
        <div style={{ color: '#666', marginBottom: '10px' }}>🏷️ {categoryName}</div>
        {dealDescription && (
          <div className="deal-description">{dealDescription}</div>
        )}
      </div>

      <p>
        {isRTL 
          ? 'يمكن للمستخدمين الآن رؤية صفقتك والتصويت عليها وترك تعليقات. نشجعك على مشاركة الصفقة مع أصدقائك!'
          : 'Les utilisateurs peuvent maintenant voir votre deal, voter et laisser des commentaires. Nous vous encourageons à partager le deal avec vos amis !'
        }
      </p>

      <div style={{ textAlign: 'center' }}>
        <a href={dealUrl} className="button">
          {isRTL ? 'عرض الصفقة' : 'Voir le deal'}
        </a>
      </div>

      <p style={{ marginTop: '30px', color: '#666', fontSize: '14px' }}>
        {isRTL 
          ? 'شكراً لمساهمتك في جعل Morocco Deals أفضل منصة للصفقات في المغرب!'
          : 'Merci de contribuer à faire de Morocco Deals la meilleure plateforme de deals au Maroc !'
        }
      </p>
    </EmailTemplate>
  );
}

// New Comment Email Template
interface NewCommentEmailProps {
  dealTitle: string;
  dealUrl: string;
  commentAuthor: string;
  commentContent: string;
  dealAuthor: string;
  locale?: string;
}

export function NewCommentEmail({
  dealTitle,
  dealUrl,
  commentAuthor,
  commentContent,
  dealAuthor,
  locale = 'fr'
}: NewCommentEmailProps) {
  const isRTL = locale === 'ar';

  return (
    <EmailTemplate 
      title={isRTL ? 'تعليق جديد على صفقتك' : 'Nouveau commentaire sur votre deal'} 
      locale={locale}
    >
      <h1 style={{ color: '#667eea', marginBottom: '20px' }}>
        {isRTL ? '💬 تعليق جديد على صفقتك' : '💬 Nouveau commentaire sur votre deal'}
      </h1>
      
      <p>
        {isRTL 
          ? `مرحباً ${dealAuthor}،`
          : `Bonjour ${dealAuthor},`
        }
      </p>
      
      <p>
        {isRTL 
          ? 'لديك تعليق جديد على صفقتك.'
          : 'Vous avez reçu un nouveau commentaire sur votre deal.'
        }
      </p>

      <div className="deal-card">
        <div className="deal-title">{dealTitle}</div>
      </div>

      <div className="comment">
        <div className="comment-author">
          {isRTL ? `من ${commentAuthor}` : `Par ${commentAuthor}`}
        </div>
        <div className="comment-content">{commentContent}</div>
      </div>

      <div style={{ textAlign: 'center' }}>
        <a href={dealUrl} className="button">
          {isRTL ? 'الرد على التعليق' : 'Répondre au commentaire'}
        </a>
      </div>

      <p style={{ marginTop: '30px', color: '#666', fontSize: '14px' }}>
        {isRTL 
          ? 'هذا تعليق إيجابي يساهم في نجاح صفقتك!'
          : 'Ce commentaire positif contribue au succès de votre deal !'
        }
      </p>
    </EmailTemplate>
  );
}

// Daily Digest Email Template
interface DailyDigestEmailProps {
  userName: string;
  alerts: Array<{
    name: string;
    deals: Array<{
      id: string;
      title: string;
      description: string;
      price: number;
      originalPrice?: number;
      merchantName?: string;
      categoryName: string;
      url: string;
    }>;
  }>;
  locale?: string;
}

export function DailyDigestEmail({
  userName,
  alerts,
  locale = 'fr'
}: DailyDigestEmailProps) {
  const isRTL = locale === 'ar';
  const totalDeals = alerts.reduce((sum, alert) => sum + alert.deals.length, 0);

  return (
    <EmailTemplate 
      title={isRTL ? 'ملخص يومي - صفقات جديدة' : 'Résumé quotidien - Nouveaux deals'} 
      locale={locale}
    >
      <h1 style={{ color: '#667eea', marginBottom: '20px' }}>
        {isRTL ? '📧 ملخصك اليومي' : '📧 Votre résumé quotidien'}
      </h1>
      
      <p>
        {isRTL 
          ? `مرحباً ${userName}،`
          : `Bonjour ${userName},`
        }
      </p>
      
      <p>
        {isRTL 
          ? `وجدنا ${totalDeals} صفقة جديدة تطابق تنبيهاتك اليوم!`
          : `Nous avons trouvé ${totalDeals} nouveaux deals qui correspondent à vos alertes aujourd'hui !`
        }
      </p>

      {alerts.map((alert, alertIndex) => (
        <div key={alertIndex} style={{ marginBottom: '30px' }}>
          <h2 style={{ color: '#667eea', borderBottom: '2px solid #eee', paddingBottom: '10px' }}>
            {isRTL ? `🔔 ${alert.name}` : `🔔 ${alert.name}`}
          </h2>
          
          {alert.deals.map((deal, dealIndex) => {
            const discount = deal.originalPrice 
              ? Math.round(((deal.originalPrice - deal.price) / deal.originalPrice) * 100)
              : 0;

            return (
              <div key={dealIndex} className="deal-card">
                <div className="deal-title">{deal.title}</div>
                {deal.merchantName && <div className="deal-merchant">🏪 {deal.merchantName}</div>}
                <div className="deal-price">
                  {deal.price} MAD
                  {deal.originalPrice && (
                    <span style={{ color: '#666', textDecoration: 'line-through', marginLeft: '10px' }}>
                      {deal.originalPrice} MAD
                    </span>
                  )}
                  {discount > 0 && (
                    <span style={{ color: '#ff6b6b', marginLeft: '10px' }}>
                      (-{discount}%)
                    </span>
                  )}
                </div>
                <div style={{ color: '#666', marginBottom: '10px' }}>🏷️ {deal.categoryName}</div>
                {deal.description && (
                  <div className="deal-description">{deal.description}</div>
                )}
                <div style={{ marginTop: '15px' }}>
                  <a href={deal.url} className="button" style={{ fontSize: '14px', padding: '8px 16px' }}>
                    {isRTL ? 'عرض الصفقة' : 'Voir le deal'}
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      ))}

      <div style={{ textAlign: 'center', marginTop: '30px' }}>
        <a href={`${process.env.NEXT_PUBLIC_SITE_URL || 'https://morocco-deals.com'}/${locale}/profile/alerts`} className="button">
          {isRTL ? 'إدارة التنبيهات' : 'Gérer mes alertes'}
        </a>
      </div>

      <p style={{ marginTop: '30px', color: '#666', fontSize: '14px' }}>
        {isRTL 
          ? 'تم إرسال هذا الملخص بناءً على التنبيهات التي قمت بإعدادها. يمكنك تعديل أو إلغاء التنبيهات في أي وقت.'
          : 'Ce résumé a été envoyé en fonction des alertes que vous avez configurées. Vous pouvez modifier ou annuler vos alertes à tout moment.'
        }
      </p>
    </EmailTemplate>
  );
}

// Helper function to render React components to HTML string
export function renderEmailToHtml(component: React.ReactElement): string {
  const ReactDOMServer = require('react-dom/server');
  return ReactDOMServer.renderToString(component);
}
