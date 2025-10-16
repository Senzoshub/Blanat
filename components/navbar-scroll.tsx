// NOTE: client component — children must be ReactNode, not a function (no render-props).
"use client";

import { useEffect, useState, createContext, useContext } from "react";

// Context pour partager l'état scrolled
const ScrollContext = createContext<boolean>(false);

export function useScrolled() {
  return useContext(ScrollContext);
}

export function NavbarScroll({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return <ScrollContext.Provider value={scrolled}>{children}</ScrollContext.Provider>;
}
