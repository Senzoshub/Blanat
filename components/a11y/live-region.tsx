"use client";

import { useEffect, useState } from "react";

type LiveRegionProps = {
  message: string;
  politeness?: "polite" | "assertive";
  clearAfter?: number;
};

/**
 * Accessible live region for screen reader announcements
 * 
 * Usage:
 * ```tsx
 * const [message, setMessage] = useState("")
 * 
 * // On success
 * setMessage("Vote enregistré avec succès")
 * 
 * <LiveRegion message={message} />
 * ```
 */
export function LiveRegion({
  message,
  politeness = "polite",
  clearAfter = 3000,
}: LiveRegionProps) {
  const [announcement, setAnnouncement] = useState(message);

  useEffect(() => {
    if (message) {
      setAnnouncement(message);

      if (clearAfter > 0) {
        const timer = setTimeout(() => {
          setAnnouncement("");
        }, clearAfter);

        return () => clearTimeout(timer);
      }
    }
  }, [message, clearAfter]);

  return (
    <div
      role="status"
      aria-live={politeness}
      aria-atomic="true"
      className="sr-only"
    >
      {announcement}
    </div>
  );
}

/**
 * Hook for managing live announcements
 */
export function useLiveAnnouncer() {
  const [message, setMessage] = useState("");
  const [politeness, setPoliteness] = useState<"polite" | "assertive">("polite");

  const announce = (msg: string, level: "polite" | "assertive" = "polite") => {
    setPoliteness(level);
    setMessage(msg);
  };

  const announceSuccess = (msg: string) => {
    announce(msg, "polite");
  };

  const announceError = (msg: string) => {
    announce(msg, "assertive");
  };

  const clear = () => {
    setMessage("");
  };

  return {
    message,
    politeness,
    announce,
    announceSuccess,
    announceError,
    clear,
  };
}

