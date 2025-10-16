"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ChevronUp, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  dealId: string;
  initialVote?: number | null; // 1, -1, or null
  temperature: number;
  ups?: number;
  downs?: number;
  className?: string;
  size?: "sm" | "md" | "lg";
  showCounts?: boolean;
};

// In-memory rate limiting for development
const voteRateLimit = new Map<string, number>();
const RATE_LIMIT_WINDOW = 1000; // 1 second
const RATE_LIMIT_MAX = 3; // Max 3 votes per second per user

export function VoteWidget({ dealId, initial = 0 }: { dealId: string; initial?: number }) {
  const [t, setT] = useState(initial);
  return (
    <div className="inline-flex items-center gap-2">
      <button aria-label="Upvote" onClick={()=>setT(t+1)} className="chip">▲</button>
      <span className="text-sm">{t}</span>
      <button aria-label="Downvote" onClick={()=>setT(t-1)} className="chip">▼</button>
    </div>
  );
}

export default VoteWidget;