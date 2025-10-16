import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://morocco-deals.com';
  
  try {
    // Get all approved deals
    const deals = await prisma.deal.findMany({
      where: { status: 'APPROVED' },
      select: {
        id: true,
        updatedAt: true,
        category: { select: { slug: true } },
        merchant: { select: { slug: true } }
      },
      orderBy: { updatedAt: 'desc' }
    });

    // Get all categories
    const categories = await prisma.category.findMany({
      select: { slug: true, createdAt: true }
    });

    // Get all merchants
    const merchants = await prisma.merchant.findMany({
      select: { slug: true, updatedAt: true }
    });

    // Generate sitemap XML
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <!-- Homepage -->
  <url>
    <loc>${siteUrl}/fr</loc>
    <xhtml:link rel="alternate" hreflang="ar" href="${siteUrl}/ar"/>
    <xhtml:link rel="alternate" hreflang="fr" href="${siteUrl}/fr"/>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${siteUrl}/ar</loc>
    <xhtml:link rel="alternate" hreflang="ar" href="${siteUrl}/ar"/>
    <xhtml:link rel="alternate" hreflang="fr" href="${siteUrl}/fr"/>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>

  <!-- Categories -->
  ${categories.map(category => `
  <url>
    <loc>${siteUrl}/fr/category/${category.slug}</loc>
    <xhtml:link rel="alternate" hreflang="ar" href="${siteUrl}/ar/category/${category.slug}"/>
    <xhtml:link rel="alternate" hreflang="fr" href="${siteUrl}/fr/category/${category.slug}"/>
    <lastmod>${category.createdAt.toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${siteUrl}/ar/category/${category.slug}</loc>
    <xhtml:link rel="alternate" hreflang="ar" href="${siteUrl}/ar/category/${category.slug}"/>
    <xhtml:link rel="alternate" hreflang="fr" href="${siteUrl}/fr/category/${category.slug}"/>
    <lastmod>${category.createdAt.toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`).join('')}

  <!-- Merchants -->
  ${merchants.map(merchant => `
  <url>
    <loc>${siteUrl}/fr/merchant/${merchant.slug}</loc>
    <xhtml:link rel="alternate" hreflang="ar" href="${siteUrl}/ar/merchant/${merchant.slug}"/>
    <xhtml:link rel="alternate" hreflang="fr" href="${siteUrl}/fr/merchant/${merchant.slug}"/>
    <lastmod>${merchant.updatedAt.toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>${siteUrl}/ar/merchant/${merchant.slug}</loc>
    <xhtml:link rel="alternate" hreflang="ar" href="${siteUrl}/ar/merchant/${merchant.slug}"/>
    <xhtml:link rel="alternate" hreflang="fr" href="${siteUrl}/fr/merchant/${merchant.slug}"/>
    <lastmod>${merchant.updatedAt.toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`).join('')}

  <!-- Deals -->
  ${deals.map(deal => `
  <url>
    <loc>${siteUrl}/fr/deal/${deal.id}</loc>
    <xhtml:link rel="alternate" hreflang="ar" href="${siteUrl}/ar/deal/${deal.id}"/>
    <xhtml:link rel="alternate" hreflang="fr" href="${siteUrl}/fr/deal/${deal.id}"/>
    <lastmod>${deal.updatedAt.toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${siteUrl}/ar/deal/${deal.id}</loc>
    <xhtml:link rel="alternate" hreflang="ar" href="${siteUrl}/ar/deal/${deal.id}"/>
    <xhtml:link rel="alternate" hreflang="fr" href="${siteUrl}/fr/deal/${deal.id}"/>
    <lastmod>${deal.updatedAt.toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>`).join('')}

  <!-- Static pages -->
  <url>
    <loc>${siteUrl}/fr/submit</loc>
    <xhtml:link rel="alternate" hreflang="ar" href="${siteUrl}/ar/submit"/>
    <xhtml:link rel="alternate" hreflang="fr" href="${siteUrl}/fr/submit"/>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
  <url>
    <loc>${siteUrl}/ar/submit</loc>
    <xhtml:link rel="alternate" hreflang="ar" href="${siteUrl}/ar/submit"/>
    <xhtml:link rel="alternate" hreflang="fr" href="${siteUrl}/fr/submit"/>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
</urlset>`;

    return new NextResponse(sitemap, {
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=3600, s-maxage=3600' // Cache for 1 hour
      }
    });

  } catch (error) {
    console.error('Error generating sitemap:', error);
    return new NextResponse('Error generating sitemap', { status: 500 });
  }
}
