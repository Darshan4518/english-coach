"use client";

import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";
import { useInstallPrompt } from "@/features/pwa/use-install-prompt";

const DISMISSED_KEY = "coach-install-dismissed";

// Self-hides once installed or dismissed - the dismissal is remembered in
// localStorage (fine here, this is a real deployed app, not a sandboxed
// artifact) so it doesn't nag on every visit.
export function InstallCard() {
  const { isInstalled, isIOS, canPromptNatively, promptInstall } = useInstallPrompt();
  const [dismissed, setDismissed] = useState(true); // hidden until checked, avoids a flash

  useEffect(() => {
    setDismissed(localStorage.getItem(DISMISSED_KEY) === "1");
  }, []);

  const dismiss = () => {
    localStorage.setItem(DISMISSED_KEY, "1");
    setDismissed(true);
  };

  if (isInstalled || dismissed) return null;
  if (!canPromptNatively && !isIOS) return null; // nothing actionable to offer

  return (
    <div className="relative rounded-2xl border border-white/10 bg-[var(--color-surface)] p-4">
      <button
        onClick={dismiss}
        className="absolute right-3 top-3 text-[var(--color-text-muted)]"
        aria-label="Dismiss"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="pr-6">
        <div className="text-sm font-medium">Install English Coach</div>
        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
          {isIOS
            ? "Add it to your Home Screen for a full-screen, app-like experience."
            : "Add it to your home screen for faster access and a full-screen experience."}
        </p>
      </div>

      {canPromptNatively ? (
        <button
          onClick={() => promptInstall()}
          className="mt-3 flex h-9 items-center gap-2 rounded-full bg-[var(--color-accent)] px-4 font-mono text-[11px] uppercase tracking-wide text-white"
        >
          <Download className="h-3.5 w-3.5" />
          Install
        </button>
      ) : (
        <div className="mt-3 flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[var(--color-surface-2)]">
            <Share className="h-3.5 w-3.5" />
          </span>
          Tap Share, then &quot;Add to Home Screen&quot;
        </div>
      )}
    </div>
  );
}
