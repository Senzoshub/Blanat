"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    try {
      // Lecture prioritaire : cookie > localStorage > système
      const fromCookie = (document.cookie.match(/(?:^|; )theme=([^;]+)/) || [])[1] as 'light' | 'dark' | undefined;
      const fromLS = localStorage.getItem('theme') as 'light' | 'dark' | null;
      const sys = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      const initial = fromCookie || fromLS || sys;
      setTheme(initial);
    } catch {
      // Fallback to dark if localStorage fails
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    
    try {
      // Mise à jour DOM, localStorage ET cookie
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
      document.cookie = `theme=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
    } catch {
      // Ignore errors
    }
  };

  return (
    <button
      onClick={toggleTheme}
      aria-label="Basculer le thème"
      className="rounded-full p-2 border border-token bg-card hover:opacity-90 focus-visible:ring-2 focus-visible:ring-brand-gold transition-opacity"
      type="button"
    >
      {theme === 'dark' ? '🌙' : '☀️'}
    </button>
  );
}
