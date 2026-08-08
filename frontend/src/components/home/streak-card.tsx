// "Uptime strip" instead of a flame icon - each block is a day, green if
// he practiced. Reads like the day-block uptime bars on a status page,
// which fits a network engineer's mental model better than a mascot.
function UptimeStrip({ days }: { days: boolean[] }) {
  return (
    <div className="flex gap-1">
      {days.map((active, i) => (
        <span
          key={i}
          className={`h-4 w-2 rounded-sm ${active ? "bg-[var(--color-signal-up)]" : "bg-white/10"}`}
        />
      ))}
    </div>
  );
}

export function StreakCard({
  currentStreak,
  wordsLearned,
  last14Days,
}: {
  currentStreak: number;
  wordsLearned: number;
  last14Days: boolean[];
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[var(--color-surface)] p-4">
      <div className="flex items-end justify-between">
        <div>
          <div className="font-mono text-2xl font-semibold">{currentStreak}</div>
          <div className="text-xs text-[var(--color-text-muted)]">day streak</div>
        </div>
        <div className="text-right">
          <div className="font-mono text-2xl font-semibold">{wordsLearned}</div>
          <div className="text-xs text-[var(--color-text-muted)]">words learned</div>
        </div>
      </div>
      <div className="mt-3">
        <UptimeStrip days={last14Days} />
      </div>
    </div>
  );
}
