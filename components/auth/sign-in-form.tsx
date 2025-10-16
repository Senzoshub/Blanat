"use client";

// NOTE: Carte forcée en sombre pour lisibilité. On pourra rethématiser plus tard via tokens.

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Mail, Lock, AlertCircle, Loader2 } from "lucide-react";

type Props = {
  next?: string;
  locale?: string;
};

export default function SignInForm({ next = "/", locale = "fr" }: Props) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const supabase = createClient();

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      setSuccess(true);
      
      // Redirect to next parameter (safe URL)
      router.push(next);
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Échec de la connexion");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);

    try {
      // Include next parameter in OAuth redirect
      const redirectTo = `${window.location.origin}/${locale}/auth/callback?next=${encodeURIComponent(next)}`;
      
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
        },
      });

      if (error) throw error;
    } catch (err: any) {
      setError(err.message || "Échec de la connexion Google");
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-token bg-card text-token shadow-soft p-6 md:p-8">
      <h1 className="text-2xl font-bold mb-1 text-token">
        {locale === "ar" ? "تسجيل الدخول" : "Se connecter"}
      </h1>
      <p className="text-muted text-sm mb-6">
        {locale === "ar"
          ? "قم بتسجيل الدخول إلى MaroDeals للنشر والتصويت"
          : "Accédez à MaroDeals pour poster et voter."}
      </p>

      {/* Success Message */}
      {success && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-sm mb-4">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>
            {locale === "ar"
              ? "تم تسجيل الدخول بنجاح! جاري إعادة التوجيه..."
              : "Connexion réussie ! Redirection..."}
          </span>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm mb-4">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form className="space-y-4" onSubmit={handleEmailSignIn}>
        <div>
          <label htmlFor="email" className="block text-sm mb-1.5 font-medium text-token">
            {locale === "ar" ? "البريد الإلكتروني" : "Email"}
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              id="email"
              type="email"
              required
              className="input-styled pl-10 focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-brand-gold disabled:opacity-50 transition-all"
              placeholder={locale === "ar" ? "you@example.com" : "vous@exemple.com"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="block text-sm mb-1.5 font-medium text-token">
            {locale === "ar" ? "كلمة المرور" : "Mot de passe"}
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              id="password"
              type="password"
              required
              className="input-styled pl-10 focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-brand-gold disabled:opacity-50 transition-all"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
          </div>
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-brand-blue to-brand-teal hover:shadow-lift focus-visible:ring-2 focus-visible:ring-[#B68C2C] transition-all"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              {locale === "ar" ? "جاري تسجيل الدخول..." : "Connexion..."}
            </>
          ) : locale === "ar" ? (
            "تسجيل الدخول"
          ) : (
            "Se connecter"
          )}
        </Button>
      </form>

      {/* Links for sign up and password reset */}
      <div className="flex flex-col gap-2 mt-4">
        <Link 
          href={`/${locale}/auth/sign-up?next=${encodeURIComponent(next)}`}
          className="text-sm text-token hover:text-brand-gold transition-colors text-center"
        >
          {locale === "ar" ? "إنشاء حساب جديد" : "Créer un compte"}
        </Link>
        <Link 
          href={`/${locale}/auth/reset-request`}
          className="text-sm text-muted hover:text-token transition-colors text-center"
        >
          {locale === "ar" ? "نسيت كلمة المرور؟" : "Mot de passe oublié ?"}
        </Link>
      </div>

      <div className="flex items-center gap-3 my-6">
        <div className="h-px bg-border-token w-full" />
        <span className="text-muted text-xs">
          {locale === "ar" ? "أو" : "ou"}
        </span>
        <div className="h-px bg-border-token w-full" />
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={handleGoogleSignIn}
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 text-token border-token hover:bg-card focus-visible:ring-2 focus-visible:ring-brand-gold"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24">
          <path
            fill="currentColor"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="currentColor"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="currentColor"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="currentColor"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
        {locale === "ar" ? "الدخول عبر Google" : "Continuer avec Google"}
      </Button>

      <p className="text-muted text-xs mt-6 text-center">
        {locale === "ar" ? (
          <>
            بالمتابعة، أنت توافق على{" "}
            <a className="underline hover:text-token" href={`/${locale}/legal/terms`}>
              شروطنا
            </a>{" "}
            و{" "}
            <a className="underline hover:text-token" href={`/${locale}/legal/privacy`}>
              سياسة الخصوصية
            </a>
            .
          </>
        ) : (
          <>
            En continuant, vous acceptez nos{" "}
            <a className="underline hover:text-token" href={`/${locale}/legal/terms`}>
              Conditions
            </a>{" "}
            et notre{" "}
            <a className="underline hover:text-token" href={`/${locale}/legal/privacy`}>
              Politique de confidentialité
            </a>
            .
          </>
        )}
      </p>
    </div>
  );
}

