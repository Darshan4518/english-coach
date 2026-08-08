"use client";

import { useQuery } from "@tanstack/react-query";
import { Clock } from "lucide-react";
import { ProgressChart } from "@/components/progress/progress-chart";
import { fetchProgressSummary } from "@/features/progress/api";
import { fetchWords } from "@/features/dictionary/api";

function formatMinutes(total: number): string {
  if (total < 60) return `${total} min`;
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  return mins ? `${hours}h ${mins}m` : `${hours}h`;
}

export default function ProgressPage() {
  const { data } = useQuery({ queryKey: ["progress", "summary"], queryFn: fetchProgressSummary });
  const { data: words } = useQuery({ queryKey: ["dictionary"], queryFn: fetchWords });

  const stats = [
    { label: "Current streak", value: data?.currentStreak ?? 0 },
    { label: "Longest streak", value: data?.longestStreak ?? 0 },
    { label: "Words learned", value: data?.totalWordsLearned ?? 0 },
    { label: "Mistakes tracked", value: data?.totalMistakesTracked ?? 0 },
  ];

  return (
    <div className="space-y-4 px-4 py-6">
      <h1 className="text-xl font-semibold">Your Progress</h1>
      <div className="grid grid-cols-2 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-white/10 bg-[var(--color-surface)] p-4">
            <div className="font-mono text-2xl font-semibold">{s.value}</div>
            <div className="text-xs text-[var(--color-text-muted)]">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[var(--color-surface)] p-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent)]/15">
          <Clock className="h-4 w-4 text-[var(--color-accent)]" />
        </span>
        <div>
          <div className="font-mono text-lg font-semibold">
            {formatMinutes(data?.totalMinutesPracticed ?? 0)}
          </div>
          <div className="text-xs text-[var(--color-text-muted)]">Total practice time</div>
        </div>
      </div>

      <ProgressChart />
      <div className="rounded-2xl border border-white/10 bg-[var(--color-surface)] p-4">
        <h2 className="mb-3 text-sm font-medium text-[var(--color-text-muted)]">Recently learned words</h2>
        {!words?.length && (
          <p className="text-sm text-[var(--color-text-muted)]">Words you learn in chat will show up here.</p>
        )}
        <ul className="space-y-2">
          {words?.slice(0, 8).map((w) => (
            <li key={w._id} className="text-sm">
              <span className="font-medium text-[var(--color-accent)]">{w.word}</span>
              <span className="text-[var(--color-text-muted)]"> — {w.meaning}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
