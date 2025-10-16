"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Filter, X } from "lucide-react";

export default function FilterBar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  
  // Stub: track active filters
  const [activeFilters, setActiveFilters] = useState({
    category: false,
    merchant: false,
    type: false,
  });

  const activeCount = Object.values(activeFilters).filter(Boolean).length;

  // Detect scroll for shadow
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 80);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleFilter = (key: keyof typeof activeFilters) => {
    setActiveFilters(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const clearFilters = () => {
    setActiveFilters({ category: false, merchant: false, type: false });
  };

  return (
    <div
      className={`sticky top-[64px] z-30 border-b border-token bg-surface/80 backdrop-blur-md transition-shadow duration-200 ${
        scrolled ? "shadow-md" : ""
      }`}
      role="region"
      aria-label="Barre de filtres"
    >
      <div className="container mx-auto px-4 py-3">
        {/* Desktop Layout */}
        <div className="hidden md:flex items-center gap-2 flex-wrap">
          {/* Filter Pills */}
          <button
            onClick={() => toggleFilter("category")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-full border transition-all focus:outline-none focus:ring-2 focus:ring-brand-gold focus:ring-offset-2 focus:ring-offset-[color:var(--surface)] ${
              activeFilters.category
                ? "bg-brand-blue/20 border-brand-blue text-token"
                : "bg-card border-token text-muted hover:bg-card hover:border-token"
            }`}
            aria-label="Filtrer par catégorie"
            aria-pressed={activeFilters.category}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>Catégories</span>
          </button>

          <button
            onClick={() => toggleFilter("merchant")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-full border transition-all focus:outline-none focus:ring-2 focus:ring-brand-gold focus:ring-offset-2 focus:ring-offset-[color:var(--surface)] ${
              activeFilters.merchant
                ? "bg-brand-blue/20 border-brand-blue text-token"
                : "bg-card border-token text-muted hover:bg-card hover:border-token"
            }`}
            aria-label="Filtrer par marchand"
            aria-pressed={activeFilters.merchant}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>Marchands</span>
          </button>

          <button
            onClick={() => toggleFilter("type")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-full border transition-all focus:outline-none focus:ring-2 focus:ring-brand-gold focus:ring-offset-2 focus:ring-offset-[color:var(--surface)] ${
              activeFilters.type
                ? "bg-brand-blue/20 border-brand-blue text-token"
                : "bg-card border-token text-muted hover:bg-card hover:border-token"
            }`}
            aria-label="Filtrer par type (local ou en ligne)"
            aria-pressed={activeFilters.type}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>Local / En ligne</span>
          </button>

          {/* Counter Chip */}
          {activeCount > 0 && (
            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-gold/20 text-brand-gold text-xs font-medium border border-brand-gold/30">
              Filtres ({activeCount})
            </div>
          )}

          {/* Clear Button */}
          {activeCount > 0 && (
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-sm text-muted hover:text-token transition-colors focus:outline-none focus:ring-2 focus:ring-brand-gold focus:ring-offset-2 focus:ring-offset-[color:var(--surface)] rounded-full"
              aria-label="Effacer tous les filtres"
            >
              <X className="w-3.5 h-3.5" />
              <span>Effacer</span>
            </button>
          )}

          {/* Apply Button (Desktop) */}
          <button
            className="ml-auto inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-full bg-gradient-to-r from-brand-blue to-brand-teal hover:shadow-lift focus:outline-none focus:ring-2 focus:ring-brand-gold focus:ring-offset-2 focus:ring-offset-[color:var(--surface)] transition-all"
            aria-label="Appliquer les filtres"
          >
            Appliquer
          </button>
        </div>

        {/* Mobile Layout */}
        <div className="md:hidden">
          <button
            onClick={() => setOpen(!open)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-token rounded-xl bg-card border border-token hover:bg-card focus:outline-none focus:ring-2 focus:ring-brand-gold focus:ring-offset-2 focus:ring-offset-[color:var(--surface)] transition-all"
            aria-label="Ouvrir les filtres"
            aria-expanded={open}
          >
            <Filter className="w-4 h-4" />
            <span>Filtres</span>
            {activeCount > 0 && (
              <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold rounded-full bg-brand-gold text-white">
                {activeCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Bottom Sheet (Stub) */}
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="md:hidden fixed inset-0 z-50 bg-black/50"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="absolute bottom-0 left-0 right-0 bg-[color:var(--card)] rounded-t-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Filtres</h3>
              <button
                onClick={() => setOpen(false)}
                className="p-2 rounded-full hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-brand-gold transition-all"
                aria-label="Fermer les filtres"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-sm text-white/70 py-8 text-center">
              Panneau filtres (stub)
            </div>

            {/* Mobile Apply Button */}
            <button
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-white rounded-xl bg-gradient-to-r from-brand-blue to-brand-teal hover:shadow-lift focus:outline-none focus:ring-2 focus:ring-brand-gold focus:ring-offset-2 focus:ring-offset-[color:var(--card)] transition-all"
              aria-label="Appliquer les filtres"
              onClick={() => setOpen(false)}
            >
              Appliquer les filtres
            </button>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}