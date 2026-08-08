"use client";

import { useRouter } from "next/navigation";
import { useAuthStore } from "@/features/auth/store";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  return (
    <div className="space-y-6 px-4 py-6">
      <h1 className="text-xl font-semibold">Settings</h1>
      <div className="rounded-2xl border border-white/10 bg-[var(--color-surface)] p-4">
        <div className="text-sm text-[var(--color-text-muted)]">Signed in as</div>
        <div className="font-medium">{user?.name}</div>
        <div className="text-sm text-[var(--color-text-muted)]">{user?.email}</div>
      </div>
      <Button
        variant="destructive"
        onClick={() => {
          logout();
          router.replace("/login");
        }}
      >
        Log out
      </Button>
    </div>
  );
}
