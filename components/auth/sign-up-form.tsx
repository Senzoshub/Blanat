"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Mail, Lock, User, AlertCircle, Loader2 } from "lucide-react";

export default function SignUpForm({ locale = "fr", next = "/fr" }: { locale?: string; next?: string }) {
  const r = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setMsg(null);

    if (password.length < 8) {
      setErr("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (password !== confirm) {
      setErr("Les mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    try {
      const emailRedirectTo = `${window.location.origin}/${locale}/auth/callback?next=${encodeURIComponent(next)}`;
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { display_name: displayName },
          emailRedirectTo
        }
      });
      if (error) throw error;

      // Si confirmation email activée (recommandé) :
      setMsg("Vérifiez votre boîte mail pour confirmer votre compte.");
      // Si tu désactives la confirmation email côté Supabase, tu peux rediriger:
      // r.push(next);
    } catch (e: any) {
      setErr(e?.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-token bg-card text-token shadow-soft p-6 md:p-8">
      <h1 className="text-2xl font-bold mb-1">
        {locale === "ar" ? "إنشاء حساب" : "Créer un compte"}
      </h1>
      <p className="text-muted text-sm mb-6">
        {locale === "ar" ? "سجل للحصول على نشر والتصويت" : "Inscrivez-vous pour poster et voter."}
      </p>

      {/* Success Message */}
      {msg && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-sm mb-4">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      {/* Error Message */}
      {err && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm mb-4">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{err}</span>
        </div>
      )}

      <form className="space-y-4" onSubmit={onSubmit}>
        <div>
          <label htmlFor="displayName" className="block text-sm mb-1.5 font-medium text-token">
            {locale === "ar" ? "الاسم المعروض (اختياري)" : "Nom affiché (optionnel)"}
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              id="displayName"
              className="input-styled pl-10 focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-brand-gold disabled:opacity-50 transition-all"
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              placeholder={locale === "ar" ? "عضو MaroDeals" : "Membre MaroDeals"}
              disabled={loading}
            />
          </div>
        </div>
        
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
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder={locale === "ar" ? "you@example.com" : "vous@exemple.com"}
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
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              disabled={loading}
            />
          </div>
        </div>
        
        <div>
          <label htmlFor="confirm" className="block text-sm mb-1.5 font-medium text-token">
            {locale === "ar" ? "تأكيد كلمة المرور" : "Confirmer le mot de passe"}
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              id="confirm"
              type="password"
              required
              className="input-styled pl-10 focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-brand-gold disabled:opacity-50 transition-all"
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              placeholder="••••••••"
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
              {locale === "ar" ? "جاري الإنشاء..." : "Création..."}
            </>
          ) : locale === "ar" ? (
            "إنشاء حساب"
          ) : (
            "Créer un compte"
          )}
        </Button>
      </form>

      <p className="text-muted text-sm mt-6 text-center">
        {locale === "ar" ? (
          <>
            مسجل بالفعل؟{" "}
            <Link className="underline hover:text-brand-gold" href={`/${locale}/auth/sign-in?next=${encodeURIComponent(next)}`}>
              تسجيل الدخول
            </Link>
          </>
        ) : (
          <>
            Déjà inscrit ?{" "}
            <Link className="underline hover:text-brand-gold" href={`/${locale}/auth/sign-in?next=${encodeURIComponent(next)}`}>
              Se connecter
            </Link>
          </>
        )}
      </p>

      <p className="text-muted text-xs mt-4 text-center">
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
