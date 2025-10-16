"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Lock, AlertCircle } from "lucide-react";

export default function ResetPasswordPage() {
  const { locale } = useParams<{ locale: string }>();
  const supabase = createClient();
  const r = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  async function submit(e: any) {
    e.preventDefault();
    setErr("");
    setOk("");
    if (password.length < 8) return setErr("Au moins 8 caractères.");
    if (password !== confirm) return setErr("Les mots de passe ne correspondent pas.");
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setOk("Mot de passe mis à jour. Redirection...")
      setTimeout(() => r.replace(`/${locale}/auth/sign-in`), 1000);
    } catch (e: any) {
      setErr(e?.message || "Erreur");
    }
  }

  // Pas obligatoire mais on peut vérifier qu'une session 'recovery' existe
  useEffect(() => { /* noop */ }, []);

  return (
    <main className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-token bg-card text-token shadow-soft p-6 md:p-8">
        <h1 className="text-2xl font-bold mb-1">
          {locale === "ar" ? "إعادة تعيين كلمة المرور" : "Réinitialiser le mot de passe"}
        </h1>
        <p className="text-muted text-sm mb-6">
          {locale === "ar" 
            ? "أدخل كلمة مرور جديدة"
            : "Entrez votre nouveau mot de passe"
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
            <label htmlFor="password" className="block text-sm mb-1.5 font-medium text-token">
              {locale === "ar" ? "كلمة المرور الجديدة" : "Nouveau mot de passe"}
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                id="password"
                className="input-styled pl-10 focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-brand-gold transition-all"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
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
                className="input-styled pl-10 focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-brand-gold transition-all"
                type="password"
                placeholder="••••••••"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
              />
            </div>
          </div>
          
          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-brand-blue to-brand-teal hover:shadow-lift focus-visible:ring-2 focus-visible:ring-[#B68C2C] transition-all"
          >
            {locale === "ar" ? "تحديث كلمة المرور" : "Mettre à jour"}
          </Button>
        </form>
      </div>
    </main>
  );
}
