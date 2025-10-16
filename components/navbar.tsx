"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import ThemeToggle from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { createClient } from "@/lib/supabase/client";
import { 
  User, 
  Settings, 
  LogOut, 
  MessageCircle,
  ChevronDown,
  Search
} from "lucide-react";

type Props = { 
  locale?: string;
  user?: {
    id: string;
    email?: string;
    profile?: {
      displayName?: string;
      avatarUrl?: string;
    };
  } | null;
};

// Search Input Component
function SearchInput({ locale }: { locale: string }) {
  const [query, setQuery] = useState("");
  const router = useRouter();
  const isRTL = locale === "ar";

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/${locale}/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch(e);
    }
  };

  return (
    <form onSubmit={handleSearch} className="w-full relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={handleKeyPress}
          aria-label={isRTL ? "البحث عن الصفقات" : "Rechercher des deals"}
          placeholder={isRTL ? "البحث عن الصفقات..." : "Rechercher des deals…"}
          className={`w-full rounded-full px-4 py-2 pl-10 text-sm bg-card border border-token text-token placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-gold transition-all ${
            isRTL ? 'text-right' : ''
          }`}
        />
      </div>
    </form>
  );
}

export default function Navbar({ locale = "fr", user }: Props) {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const supabase = createClient();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = `/${locale}`;
  };

  const getUserInitials = (displayName?: string, email?: string) => {
    if (displayName) {
      return displayName
        .split(' ')
        .map(name => name[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    if (email) {
      return email[0].toUpperCase();
    }
    return 'U';
  };

  return (
    <nav className="w-full sticky top-0 z-40 bg-surface/80 backdrop-blur border-b border-token">
      <div className="container mx-auto h-14 flex items-center gap-3">
        {/* Logo */}
        <Link href={`/${locale}`} className="text-lg font-bold hover:opacity-90 transition-opacity">
          <span className="text-brand-blue">Maro</span>
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-brand-gold mx-0.5 align-middle" />
          <span className="text-token">Deals</span>
        </Link>

        {/* Search Input (Desktop) */}
        <div className="hidden md:flex ml-4 flex-1 max-w-md">
          <SearchInput locale={locale} />
        </div>

        {/* Right Section */}
        <div className="ml-auto flex items-center gap-2">
          <Link href={`/${locale}/hot`} className="hidden md:inline text-sm text-muted hover:text-token transition-colors px-2 py-1">
            🔥 Hot
          </Link>
          <Link href={`/${locale}/new`} className="hidden md:inline text-sm text-muted hover:text-token transition-colors px-2 py-1">
            ✨ New
          </Link>
          
          <ThemeToggle />
          
          {user ? (
            <div className="relative">
              {/* User Menu Button */}
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 p-2 rounded-lg hover:bg-card transition-colors"
                aria-label="Menu utilisateur"
              >
                <Avatar className="w-8 h-8">
                  <AvatarImage src={user.profile?.avatarUrl} alt={user.profile?.displayName || user.email} />
                  <AvatarFallback className="text-xs">
                    {getUserInitials(user.profile?.displayName, user.email)}
                  </AvatarFallback>
                </Avatar>
                <ChevronDown className="w-4 h-4 text-muted" />
              </button>

              {/* User Menu Dropdown */}
              {showUserMenu && (
                <>
                  {/* Backdrop */}
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setShowUserMenu(false)}
                  />
                  
                  {/* Menu */}
                  <div className="absolute right-0 top-full mt-2 w-56 bg-card border border-token rounded-xl shadow-lift z-50">
                    <div className="p-3 border-b border-token">
                      <p className="text-sm font-medium text-token">
                        {user.profile?.displayName || user.email?.split('@')[0]}
                      </p>
                      <p className="text-xs text-muted">{user.email}</p>
                    </div>
                    
                    <div className="p-2 space-y-1">
                      <Link
                        href={`/${locale}/profile/${user.id}`}
                        className="flex items-center gap-3 px-3 py-2 text-sm text-token hover:bg-surface rounded-lg transition-colors"
                        onClick={() => setShowUserMenu(false)}
                      >
                        <User className="w-4 h-4" />
                        Mon profil
                      </Link>
                      
                      <Link
                        href={`/${locale}/profile/${user.id}?tab=comments`}
                        className="flex items-center gap-3 px-3 py-2 text-sm text-token hover:bg-surface rounded-lg transition-colors"
                        onClick={() => setShowUserMenu(false)}
                      >
                        <MessageCircle className="w-4 h-4" />
                        Mes commentaires
                      </Link>
                      
                      <Link
                        href={`/${locale}/account`}
                        className="flex items-center gap-3 px-3 py-2 text-sm text-token hover:bg-surface rounded-lg transition-colors"
                        onClick={() => setShowUserMenu(false)}
                      >
                        <Settings className="w-4 h-4" />
                        Paramètres
                      </Link>
                      
                      <hr className="my-2 border-token" />
                      
                      <button
                        onClick={handleSignOut}
                        className="flex items-center gap-3 w-full px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Se déconnecter
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <Link href={`/${locale}/auth/sign-in`} className="hidden md:inline text-sm text-muted hover:text-token transition-colors px-2 py-1">
                → Se connecter
              </Link>
              <Link href={`/${locale}/auth/sign-up`} className="hidden md:inline text-sm text-muted hover:text-token transition-colors px-2 py-1 ml-2">
                Créer un compte
              </Link>
            </>
          )}
          
          <Link href={`/${locale}/submit`}>
            <Button size="sm" className="ml-2 bg-gradient-to-r from-brand-blue to-brand-teal hover:shadow-lift">
              + Poster
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  );
}