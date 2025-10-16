// TODO: always use 'node:crypto' on server; never import the NPM 'crypto' package.
import Navbar from "@/components/navbar"
import { CookieConsent } from "@/components/cookie-consent"
import { Footer } from "@/components/footer"
import { createClient } from "@/lib/supabase/server"
import Script from "next/script"

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params; // ✅ Next 15: params est une Promise
  const dir = locale === "ar" ? "rtl" : "ltr";
  
  // Get user data for navbar
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  let userWithProfile = null;
  if (user) {
    // Fetch user profile
    const { data: profile } = await supabase
      .from('UserProfile')
      .select('displayName, avatarUrl')
      .eq('userId', user.id)
      .single();
    
    userWithProfile = {
      id: user.id,
      email: user.email,
      profile: profile || undefined
    };
  }
  
  return (
    <>
      {/* Plausible Analytics */}
      {process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN && (
        <Script
          defer
          data-domain={process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN}
          src="https://plausible.io/js/script.js"
        />
      )}
      
      <div dir={dir} className="flex flex-col min-h-screen">
        <Navbar locale={locale} user={userWithProfile} />
        <main className="flex-1">{children}</main>
        <Footer locale={locale} />
        <CookieConsent locale={locale} />
      </div>
    </>
  );
}

export function generateStaticParams() {
  return [{ locale: "fr" }, { locale: "ar" }];
}

