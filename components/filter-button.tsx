"use client";

import { Button } from "@/components/ui/button";
import { Filter } from "lucide-react";

export function FilterButton({ onClick }:{ onClick?: ()=>void }) {
  return (
    <Button 
      variant="outline" 
      onClick={onClick}
      className="focus:outline-none focus:ring-2 focus:ring-brand-gold focus:ring-offset-2 focus:ring-offset-[color:var(--surface)]"
      aria-label="Ouvrir les filtres de recherche"
    >
      <Filter className="w-4 h-4 mr-2" aria-hidden="true" />
      Filtrer
    </Button>
  );
}

export default FilterButton;