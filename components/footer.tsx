import Link from 'next/link';

type FooterProps = {
  locale?: string;
};

export function Footer({ locale = 'fr' }: FooterProps) {
  const isRTL = locale === 'ar';

  return (
    <footer className="mt-auto border-t border-token bg-surface">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <h3 className="text-lg font-bold mb-4 text-token">
              <span className="text-brand-blue">Maro</span>
              <span className="text-brand-gold">Deals</span>
            </h3>
            <p className="text-sm text-muted-foreground">
              {isRTL
                ? 'أفضل الصفقات والعروض في المغرب'
                : 'Les meilleures offres et deals au Maroc'}
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-semibold mb-4 text-token">
              {isRTL ? 'التصفح' : 'Navigation'}
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href={`/${locale}/hot`}
                  className="text-muted hover:text-token transition-colors"
                >
                  {isRTL ? 'الصفقات الساخنة' : 'Deals Hot'}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/new`}
                  className="text-muted hover:text-token transition-colors"
                >
                  {isRTL ? 'الجديد' : 'Nouveautés'}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/search`}
                  className="text-muted hover:text-token transition-colors"
                >
                  {isRTL ? 'البحث' : 'Recherche'}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/submit`}
                  className="text-muted hover:text-token transition-colors"
                >
                  {isRTL ? 'نشر صفقة' : 'Poster un deal'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold mb-4">
              {isRTL ? 'قانوني' : 'Légal'}
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href={`/${locale}/legal/terms`}
                  className="text-muted hover:text-token transition-colors"
                >
                  {isRTL ? 'شروط الاستخدام' : "Conditions d'utilisation"}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/legal/privacy`}
                  className="text-muted hover:text-token transition-colors"
                >
                  {isRTL ? 'سياسة الخصوصية' : 'Politique de confidentialité'}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/legal/cookies`}
                  className="text-muted hover:text-token transition-colors"
                >
                  {isRTL ? 'سياسة الكوكيز' : 'Politique des cookies'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">
              {isRTL ? 'اتصل بنا' : 'Contact'}
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="mailto:contact@marodeals.ma"
                  className="text-muted hover:text-token transition-colors"
                >
                  contact@marodeals.ma
                </a>
              </li>
              <li>
                <a
                  href="https://twitter.com/marodeals"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted hover:text-token transition-colors"
                >
                  Twitter
                </a>
              </li>
              <li>
                <a
                  href="https://facebook.com/marodeals"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted hover:text-token transition-colors"
                >
                  Facebook
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-8 border-t border-white/5">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
            <p>
              © {new Date().getFullYear()} MaroDeals.{' '}
              {isRTL ? 'جميع الحقوق محفوظة.' : 'Tous droits réservés.'}
            </p>
            <div className="flex items-center gap-4">
              <Link
                href={locale === 'ar' ? '/fr' : '/ar'}
                className="hover:text-[color:var(--text)] transition-colors"
              >
                {locale === 'ar' ? 'Français' : 'العربية'}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

