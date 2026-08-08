"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ModeGrid } from "@/components/home/mode-grid";
import { StreakCard } from "@/components/home/streak-card";
import { GoalChecklist } from "@/components/home/goal-checklist";
import { InstallCard } from "@/components/pwa/install-card";
import { useAuthStore } from "@/features/auth/store";
import { fetchProgressSummary, fetchTodaysChallenge, fetchDailyProgress } from "@/features/progress/api";
import { fetchConversations } from "@/features/history/api";

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good Morning";
  if (h < 17) return "Good Afternoon";
  return "Good Evening";
}

function buildUptimeStrip(entries: { date: string; messagesExchanged: number }[] | undefined): boolean[] {
  const activeDates = new Set((entries ?? []).filter((e) => e.messagesExchanged > 0).map((e) => e.date));
  const days: boolean[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(activeDates.has(d.toISOString().slice(0, 10)));
  }
  return days;
}

export default function HomePage() {
  const name = useAuthStore((s) => s.user?.name) ?? "Darshan";
  const { data: summary } = useQuery({ queryKey: ["progress", "summary"], queryFn: fetchProgressSummary });
  const { data: challenge } = useQuery({ queryKey: ["challenge", "today"], queryFn: fetchTodaysChallenge });
  const { data: daily } = useQuery({ queryKey: ["progress", "daily", 14], queryFn: () => fetchDailyProgress(14) });
  const { data: recent } = useQuery({ queryKey: ["conversations", "recent"], queryFn: () => fetchConversations() });
  const mostRecent = recent?.[0];

  return (
    <div className="space-y-6 px-4 pb-6 pt-6">
      <div>
        <h1 className="text-2xl font-semibold">
          {greeting()}, {name} 👋
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">Ready for today&apos;s practice?</p>
      </div>

      <InstallCard />

      <StreakCard
        currentStreak={summary?.currentStreak ?? 0}
        wordsLearned={summary?.totalWordsLearned ?? 0}
        last14Days={buildUptimeStrip(daily)}
      />

      <GoalChecklist />

      {challenge && (
        <div className="rounded-2xl border border-white/10 bg-[var(--color-surface)] p-4">
          <div className="font-mono text-[11px] uppercase tracking-wide text-[var(--color-text-muted)]">
            Today&apos;s focus
          </div>
          <div className="mt-1 font-medium">{challenge.topic}</div>
        </div>
      )}

      <div>
        <h2 className="mb-3 text-sm font-medium text-[var(--color-text-muted)]">Quick Start</h2>
        <ModeGrid variant="featured" />
      </div>

      <Link
        href={mostRecent ? `/chat/${mostRecent._id}` : "/chat?mode=coach"}
        className="block rounded-2xl border border-white/10 bg-[var(--color-surface)] px-4 py-3 text-center text-sm font-medium"
      >
        {mostRecent ? "Continue Last Lesson →" : "Start Practicing →"}
      </Link>
    </div>
  );
}
