"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { User, Mail, Image, Loader2, LogOut, Save, AlertCircle } from "lucide-react";

type UserData = {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string;
};

export default function AccountClient({ user }: { user: UserData }) {
  const router = useRouter();
  const supabase = createClient();

  const [displayName, setDisplayName] = useState(user.displayName);
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await fetch("/api/profile/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          displayName,
          avatarUrl,
        }),
      });

      if (!response.ok) throw new Error("Échec de la mise à jour");

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || "Erreur lors de la mise à jour");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/fr");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Mon compte</h1>
          <p className="text-sm text-white/60 mt-1">
            Gérez vos informations personnelles
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleSignOut}
          className="focus:ring-2 focus:ring-brand-gold"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Déconnexion
        </Button>
      </div>

      {/* Profile Card */}
      <div className="card p-6 space-y-6">
        {/* Success Message */}
        {success && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-sm">
            <AlertCircle className="w-4 h-4" />
            <span>Profil mis à jour avec succès !</span>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
        )}

        {/* Email (read-only) */}
        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2">
            <Mail className="w-4 h-4" />
            Email
          </label>
          <input
            type="email"
            value={user.email}
            disabled
            className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white/40 cursor-not-allowed"
          />
          <p className="text-xs text-white/40">
            L'email ne peut pas être modifié
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleUpdate} className="space-y-4">
          {/* Display Name */}
          <div className="space-y-2">
            <label htmlFor="displayName" className="text-sm font-medium flex items-center gap-2">
              <User className="w-4 h-4" />
              Nom d'affichage
            </label>
            <input
              id="displayName"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Votre nom"
              disabled={loading}
              className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-brand-gold disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            />
          </div>

          {/* Avatar URL */}
          <div className="space-y-2">
            <label htmlFor="avatarUrl" className="text-sm font-medium flex items-center gap-2">
              <Image className="w-4 h-4" />
              URL de l'avatar
            </label>
            <input
              id="avatarUrl"
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://exemple.com/avatar.jpg"
              disabled={loading}
              className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-brand-gold focus:border-brand-gold disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            />
          </div>

          {/* Avatar Preview */}
          {avatarUrl && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/10">
              <div className="w-12 h-12 rounded-full overflow-hidden bg-white/10">
                <img
                  src={avatarUrl}
                  alt="Avatar preview"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = "/placeholder-avatar.png";
                  }}
                />
              </div>
              <div>
                <p className="text-sm font-medium">{displayName || "Utilisateur"}</p>
                <p className="text-xs text-white/40">Aperçu de l'avatar</p>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-brand-blue to-brand-teal hover:shadow-lift focus:ring-2 focus:ring-brand-gold focus:ring-offset-2 focus:ring-offset-[color:var(--card)] transition-all"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Mise à jour...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Enregistrer les modifications
              </>
            )}
          </Button>
        </form>
      </div>

      {/* User ID (for debugging) */}
      <div className="card p-4">
        <p className="text-xs text-white/40 font-mono break-all">
          User ID: {user.id}
        </p>
      </div>
    </div>
  );
}

