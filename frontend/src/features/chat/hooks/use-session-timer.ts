"use client";

import { useEffect, useRef } from "react";
import { reportSessionMinute } from "@/features/progress/api";

/**
 * Reports practice time in 1-minute increments while `active` is true,
 * pausing when the tab isn't visible. Simpler and more reliable than
 * trying to catch a single "session ended" event on unmount, which would
 * need sendBeacon (no custom Authorization header support) and can be
 * missed entirely if the tab is just closed rather than navigated away
 * from.
 */
export function useSessionTimer(active: boolean): void {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!active) return;

    const tick = () => {
      if (document.visibilityState !== "visible") return;
      reportSessionMinute().catch(() => {
        // best-effort - a missed tick just slightly undercounts practice time
      });
    };

    intervalRef.current = setInterval(tick, 60_000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [active]);
}
