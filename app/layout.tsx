// TODO: always use 'node:crypto' on server; never import the NPM 'crypto' package.
import type { Metadata, Viewport } from 'next'
import { Inter, Tajawal } from 'next/font/google'
import { cookies } from 'next/headers'
import './globals.css'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const tajawal = Tajawal({ 
  subsets: ['arabic'],
  weight: ['200', '300', '400', '500', '700', '800', '900'],
  variable: '--font-tajawal',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'MaroDeals - Meilleurs Deals au Maroc',
  description: 'Découvrez et partagez les meilleurs deals au Maroc',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/favicon.png',
    apple: '/icon-192.png',
  },
}

// Move theme-color to the dedicated export:
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0F1115' }, 
    { media: '(prefers-color-scheme: light)', color: '#F5F7FB' }
  ],
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // ✅ Next 15 dynamic API is async
  const cookieStore = await cookies();
  const theme = (cookieStore.get("theme")?.value as "dark" | "light" | undefined) ?? "dark";

  return (
    <html lang="fr" dir="ltr" data-theme={theme} suppressHydrationWarning>
      <head>
        {/* init theme before hydration so server+client match */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{
              var m=document.cookie.match(/(?:^|; )theme=([^;]+)/);
              var fromCookie=m&&m[1];
              var fromLS=localStorage.getItem('theme');
              var sys=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
              var t=fromCookie||fromLS||sys;
              document.documentElement.setAttribute('data-theme',t);
              localStorage.setItem('theme',t);
            }catch(e){}})();`,
          }}
        />
      </head>
      <body className={`${inter.variable} ${tajawal.variable} font-inter antialiased bg-bg text-token`}>
        <a 
          href="#main-content" 
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-brand-gold focus:text-white focus:rounded-md focus:ring-2 focus:ring-brand-gold focus:ring-offset-2"
        >
          Aller au contenu principal
        </a>
        {children}
      </body>
    </html>
  )
}
