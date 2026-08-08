"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, MessageCircle, Dumbbell, LineChart, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/chat", label: "Chat", icon: MessageCircle },
  { href: "/practice", label: "Practice", icon: Dumbbell },
  { href: "/progress", label: "Progress", icon: LineChart },
  { href: "/settings", label: "Settings", icon: Settings },
];

// Deliberately NOT fixed/absolute - it's a normal flex child at the bottom
// of the (main) layout's column, so it reserves its own space instead of
// overlapping page content (a very common mobile-web layout bug).
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="shrink-0 border-t border-white/10 bg-[var(--color-bg)]/95 backdrop-blur safe-bottom">
      <div className="mx-auto flex max-w-md items-center justify-around py-2">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link key={href} href={href} className="flex min-w-[56px] flex-col items-center gap-1 py-1">
              <Icon
                className={cn("h-5 w-5", active ? "text-[var(--color-accent)]" : "text-[var(--color-text-muted)]")}
              />
              <span
                className={cn(
                  "font-mono text-[10px] uppercase tracking-wide",
                  active ? "text-[var(--color-accent)]" : "text-[var(--color-text-muted)]"
                )}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
