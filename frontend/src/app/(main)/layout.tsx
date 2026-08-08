"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/features/auth/store";
import { BottomNav } from "@/components/layout/bottom-nav";
import { OfflineBanner } from "@/components/pwa/offline-banner";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const token = useAuthStore((s) => s.token);
  const [hydrated, setHydrated] = useState(false);

  // Zustand's persisted store reads localStorage on mount, which is
  // client-only - wait a tick before trusting `token` so we don't flash
  // a redirect to /login for someone who's actually signed in.
  useEffect(() => setHydrated(true), []);

  useEffect(() => {
    if (hydrated && !token) router.replace("/login");
  }, [hydrated, token, router]);

  if (!hydrated || !token) return null;

  return (
    <div className="flex h-[100dvh] flex-col safe-top">
      <OfflineBanner />
      <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
      <BottomNav />
    </div>
  );
}
