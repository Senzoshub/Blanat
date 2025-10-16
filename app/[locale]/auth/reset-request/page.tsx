"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Mail, AlertCircle } from "lucide-react";

export default function ResetRequestPage() {
  const { locale } = useParams<{ locale: string }>();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [ok, setOk] = useState("");
  const [err, setErr] = useState("");

  async function submit(e: any) {
    e.preventDefault();
    setErr("");
    setOk("");
    try {
      await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/${locale}/auth/reset`
      });
      setOk("Vérifiez votre email pour réinitialiser le mot de passe.");
    } catch (e: any) {
      setErr(e?.message || "Erreur");
    }
  }

  return (
    <main className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-token bg-card text-token shadow-soft p-6 md:p-8">
        <h1 className="text-2xl font-bold mb-1">
          {locale === "ar" ? "نسيان كلمة المرور" : "Mot de passe oublié"}
        </h1>
        <p className="text-muted text-sm mb-6">
          {locale === "ar" 
            ? "أدخل بريدك الإلكتروني لاستلام رابط إعادة تعيين كلمة المرور."
            : "Entrez votre email pour recevoir le lien de réinitialisation."
          }
        </p>

        {/* Success Message */}
        {ok && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-sm mb-4">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{ok}</span>
          </div>
        )}

        {/* Error Message */}
        {err && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm mb-4">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{err}</span>
          </div>
        )}

        <form className="space-y-4" onSubmit={submit}>
          <div>
            <label htmlFor="email" className="block text-sm mb-1.5 font-medium text-token">
              {locale === "ar" ? "البريد الإلكتروني" : "Email"}
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                id="email"
                className="input-styled pl-10 focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-brand-gold transition-all"
                type="email"
                required
                placeholder={locale === "ar" ? "you@example.com" : "vous@exemple.com"}
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
          </div>
          
          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-brand-blue to-brand-teal hover:shadow-lift focus-visible:ring-2 focus-visible:ring-[#B68C2C] transition-all"
          >
            {locale === "ar" ? "إرسال الرابط" : "Envoyer le lien"}
          </Button>
        </form>

        <p className="text-muted text-sm mt-6 text-center">
          {locale === "ar" ? (
            <>
              تذكرت كلمة المرور؟{" "}
              <a className="underline hover:text-brand-gold" href={`/${locale}/auth/sign-in`}>
                تسجيل الدخول
              </a>
            </>
          ) : (
            <>
              Vous vous souvenez ?{" "}
              <a className="underline hover:text-brand-gold" href={`/${locale}/auth/sign-in`}>
                Se connecter
              </a>
            </>
          )}
        </p>
      </div>
    </main>
  );
}
