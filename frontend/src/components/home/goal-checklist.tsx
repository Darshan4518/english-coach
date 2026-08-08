"use client";

import { useQuery } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { fetchDailyProgress, type DailyEntry } from "@/features/progress/api";
import { cn } from "@/lib/utils";

const GOALS: { key: string; label: string; check: (d?: DailyEntry) => boolean }[] = [
  { key: "speaking", label: "10 minutes of speaking", check: (d) => (d?.messagesExchanged ?? 0) >= 6 },
  { key: "grammar", label: "5 grammar corrections", check: (d) => (d?.mistakesCorrected ?? 0) >= 5 },
  { key: "vocabulary", label: "5 new words", check: (d) => (d?.newWordsLearned ?? 0) >= 5 },
  {
    key: "interview",
    label: "1 interview question",
    check: (d) => (d?.technicalInterviewTurns ?? 0) + (d?.hrInterviewTurns ?? 0) >= 1,
  },
  { key: "pronunciation", label: "1 pronunciation exercise", check: (d) => (d?.pronunciationTurns ?? 0) >= 1 },
];

export function GoalChecklist() {
  const { data } = useQuery({ queryKey: ["progress", "daily", 1], queryFn: () => fetchDailyProgress(1) });
  const today = data?.[data.length - 1];

  return (
    <div className="rounded-2xl border border-white/10 bg-[var(--color-surface)] p-4">
      <h2 className="mb-3 text-sm font-medium text-[var(--color-text-muted)]">Today&apos;s Goal</h2>
      <ul className="space-y-2">
        {GOALS.map((g) => {
          const done = g.check(today);
          return (
            <li key={g.key} className="flex items-center gap-2 text-sm">
              <span
                className={cn(
                  "flex h-5 w-5 items-center justify-center rounded-full border",
                  done ? "border-[var(--color-signal-up)] bg-[var(--color-signal-up)]/20" : "border-white/20"
                )}
              >
                {done && <Check className="h-3 w-3 text-[var(--color-signal-up)]" />}
              </span>
              <span className={done ? "text-[var(--color-text-muted)] line-through" : ""}>{g.label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
