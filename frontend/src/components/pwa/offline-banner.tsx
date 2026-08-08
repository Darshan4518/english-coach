"use client";

import { WifiOff } from "lucide-react";
import { useOnlineStatus } from "@/features/pwa/use-online-status";

export function OfflineBanner() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="flex shrink-0 items-center justify-center gap-2 bg-[var(--color-signal-warn)]/15 px-4 py-2 font-mono text-[11px] uppercase tracking-wide text-[var(--color-signal-warn)]">
      <WifiOff className="h-3.5 w-3.5" />
      Offline — chat and live data need a connection
    </div>
  );
}
