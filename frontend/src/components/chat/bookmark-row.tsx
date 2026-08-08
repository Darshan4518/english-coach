"use client";

import Link from "next/link";
import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { MODES } from "@/features/chat/modes";
import type { BookmarkedMessage } from "@/features/history/api";

export function BookmarkRow({ bookmark }: { bookmark: BookmarkedMessage }) {
  const modeMeta = MODES.find((m) => m.mode === bookmark.conversation?.mode);
  const Icon = (Icons as unknown as Record<string, LucideIcon>)[modeMeta?.icon ?? "MessageCircle"] ?? Icons.MessageCircle;
  const snippet = bookmark.correction?.corrected ?? bookmark.correction?.natural ?? bookmark.content;

  return (
    <Link
      href={bookmark.conversation ? `/chat/${bookmark.conversation._id}` : "/chat"}
      className="block rounded-xl border border-white/10 bg-[var(--color-surface)] p-3"
    >
      <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
        <Icon className="h-3.5 w-3.5" />
        {modeMeta?.label ?? "Chat"}
      </div>
      <p className="mt-1.5 text-sm">{snippet}</p>
    </Link>
  );
}
