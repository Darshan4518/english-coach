"use client";

import { useEffect, useState } from "react";

export function useOnlineStatus(): boolean {
  // Default to true so SSR and the client's first render agree (avoids a
  // hydration mismatch) - the real value is picked up in the effect below,
  // which only runs client-side.
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  return isOnline;
}
