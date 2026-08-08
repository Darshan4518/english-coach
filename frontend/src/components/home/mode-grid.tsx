"use client";

import Link from "next/link";
import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { MODES } from "@/features/chat/modes";
import { Card } from "@/components/ui/card";

interface ModeGridProps {
  // "featured" -> the original 8 core modes (Home's Quick Start).
  // "all" -> every mode, including newer ones like Picture Description
  // (Practice page). Keeps Home from growing every time a mode is added.
  variant?: "featured" | "all";
}

export function ModeGrid({ variant = "all" }: ModeGridProps) {
  const modes = variant === "featured" ? MODES.filter((m) => m.featured) : MODES;

  return (
    <div className="grid grid-cols-2 gap-3">
      {modes.map((m) => {
        const Icon = (Icons as unknown as Record<string, LucideIcon>)[m.icon] ?? Icons.MessageCircle;
        return (
          <Link key={m.mode} href={`/chat?mode=${m.mode}`}>
            <Card className="h-full p-4 transition-transform active:scale-95">
              <Icon className="mb-2 h-6 w-6 text-[var(--color-accent)]" />
              <div className="text-sm font-medium">{m.label}</div>
              <div className="mt-1 text-xs text-[var(--color-text-muted)]">{m.description}</div>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
