"use client";

import { useCallback } from "react";

function stripMarkdown(text: string): string {
  return text
    .replace(/[*_#>`]/g, "")
    .replace(/❌|✅|🌟|📘|📚|🎯/g, "")
    .replace(/\n+/g, ". ");
}

export function useSpeechSynthesis() {
  const speak = useCallback((text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(stripMarkdown(text));
    utterance.lang = "en-US";
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  }, []);

  const stop = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  return { speak, stop };
}
