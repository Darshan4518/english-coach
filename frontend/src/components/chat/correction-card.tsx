"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import type { Correction } from "@/features/chat/types";

// Renders like a signal-strength indicator (5 bars) rather than a generic
// progress ring - fits the network-engineering frame of the whole app.
function SignalBar({ score }: { score: number }) {
  const filled = Math.round((score / 100) * 5);
  const color =
    score >= 80
      ? "var(--color-signal-up)"
      : score >= 50
        ? "var(--color-signal-warn)"
        : "var(--color-signal-down)";
  return (
    <span className="font-mono text-xs tracking-tight" style={{ color }}>
      {Array.from({ length: 5 }, (_, i) => (i < filled ? "▮" : "▯")).join("")} {score}/100
    </span>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API can be unavailable (e.g. insecure context) - fail quietly.
    }
  };

  return (
    <button
      onClick={handleCopy}
      className="shrink-0 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
      aria-label="Copy corrected sentence"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-[var(--color-signal-up)]" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}

// The correction renders as a real -/+ diff, like a terminal or config
// diff - deliberately, since that's what Darshan reads every day at work.
export function CorrectionCard({ correction }: { correction: Correction }) {
  const copyText = correction.natural || correction.corrected;

  return (
    <div className="mt-2 overflow-hidden rounded-xl border border-white/10 bg-[var(--color-bg)]/60">
      {correction.hasError && correction.originalQuote && correction.corrected ? (
        <div className="font-mono text-[13px] leading-relaxed">
          <div className="border-l-2 border-[var(--color-signal-down)] bg-[var(--color-signal-down)]/10 px-3 py-1.5 text-[var(--color-signal-down)]">
            <span className="select-none opacity-60">- </span>
            <span className="line-through decoration-1">{correction.originalQuote}</span>
          </div>
          <div className="flex items-center justify-between gap-2 border-l-2 border-[var(--color-signal-up)] bg-[var(--color-signal-up)]/10 px-3 py-1.5 text-[var(--color-signal-up)]">
            <span>
              <span className="select-none opacity-60">+ </span>
              {correction.corrected}
            </span>
            {copyText && <CopyButton text={copyText} />}
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 border-l-2 border-[var(--color-signal-up)] bg-[var(--color-signal-up)]/10 px-3 py-1.5 font-mono text-[13px] text-[var(--color-signal-up)]">
          ✓ Already correct
          {copyText && <CopyButton text={copyText} />}
        </div>
      )}

      <div className="space-y-2 px-3 py-2.5 text-[14px]">
        {correction.natural && (
          <p>
            <span className="font-mono text-[11px] uppercase tracking-wide text-[var(--color-text-muted)]">
              Natural —{" "}
            </span>
            {correction.natural}
          </p>
        )}
        {correction.explanation && (
          <p className="text-[var(--color-text-muted)]">{correction.explanation}</p>
        )}
        {!!correction.vocabSuggestions?.length && (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {correction.vocabSuggestions.map((v) => (
              <span
                key={v.word}
                className="rounded-full bg-[var(--color-accent)]/15 px-2 py-0.5 font-mono text-[11px] text-[var(--color-accent)]"
              >
                {v.word}
              </span>
            ))}
          </div>
        )}
        {typeof correction.confidenceScore === "number" && (
          <div className="pt-1">
            <SignalBar score={correction.confidenceScore} />
          </div>
        )}
      </div>
    </div>
  );
}
