"use client";

import { useQuery } from "@tanstack/react-query";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { fetchDailyProgress } from "@/features/progress/api";

export function ProgressChart() {
  const { data } = useQuery({ queryKey: ["progress", "daily", 14], queryFn: () => fetchDailyProgress(14) });

  const chartData = (data ?? []).map((d) => ({
    date: d.date.slice(5),
    messages: d.messagesExchanged,
    confidence: d.averageConfidenceScore,
  }));

  return (
    <div className="rounded-2xl border border-white/10 bg-[var(--color-surface)] p-4">
      <h2 className="mb-3 text-sm font-medium text-[var(--color-text-muted)]">Last 14 days</h2>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="date" stroke="rgba(255,255,255,0.4)" fontSize={11} />
            <YAxis stroke="rgba(255,255,255,0.4)" fontSize={11} />
            <Tooltip
              contentStyle={{ background: "#12161c", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }}
            />
            <Line type="monotone" dataKey="messages" stroke="var(--color-accent)" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="confidence" stroke="var(--color-signal-up)" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
