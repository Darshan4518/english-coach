"use client";

import { useState } from "react";
import { Send, Mic, Square } from "lucide-react";
import { useSpeechRecognition } from "@/features/chat/hooks/use-speech-recognition";
import { useMicLevel } from "@/features/chat/hooks/use-mic-level";
import { VoiceWaveform } from "./voice-waveform";
import { cn } from "@/lib/utils";
import type { CoachMode } from "@/features/chat/types";

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
  mode?: CoachMode;
}

// Devanagari (Hindi/Marathi/etc.) and Kannada Unicode ranges - "Think in
// English" mode blocks these mechanically rather than just asking the AI
// to discourage translation, since a prompt instruction is easy to slip
// past but a script check isn't. Voice input isn't guarded the same way:
// SpeechRecognition is locked to en-US, so it already can't transcribe
// speech in another script.
const NON_LATIN_SCRIPT_RE = /[\u0900-\u097F\u0C80-\u0CFF]/;

export function ChatInput({ onSend, disabled, mode }: ChatInputProps) {
  const [text, setText] = useState("");
  const [blocked, setBlocked] = useState(false);
  const { isListening, isSupported, start, stop } = useSpeechRecognition({
    onResult: (transcript, isFinal) => {
      if (isFinal) setText((prev) => (prev ? `${prev} ${transcript}` : transcript));
    },
  });
  const analyserRef = useMicLevel(isListening);

  const handleSend = () => {
    if (!text.trim()) return;
    if (mode === "think-in-english" && NON_LATIN_SCRIPT_RE.test(text)) {
      setBlocked(true);
      return;
    }
    onSend(text.trim());
    setText("");
    setBlocked(false);
  };

  return (
    <div className="border-t border-white/10 bg-[var(--color-bg)]/95 backdrop-blur">
      {blocked && (
        <p className="px-3 pt-2 text-center text-xs text-[var(--color-signal-warn)]">
          Try phrasing that in English — no translations in this mode!
        </p>
      )}
      <div className="flex items-end gap-2 px-3 py-2">
        {isSupported && (
          <button
            type="button"
            onClick={() => (isListening ? stop() : start())}
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors",
              isListening
                ? "bg-[var(--color-signal-down)] text-white"
                : "bg-[var(--color-surface-2)] text-[var(--color-text)]"
            )}
          >
            {isListening ? <Square className="h-4 w-4" /> : <Mic className="h-5 w-5" />}
          </button>
        )}

        {isListening ? (
          <div className="flex h-11 flex-1 items-center rounded-2xl bg-[var(--color-surface-2)] px-4">
            <VoiceWaveform analyserRef={analyserRef} active={isListening} barColor="var(--color-signal-down)" />
          </div>
        ) : (
          <textarea
            autoFocus
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (blocked) setBlocked(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            rows={1}
            placeholder="Type or speak in English..."
            className="max-h-32 flex-1 resize-none rounded-2xl bg-[var(--color-surface-2)] px-4 py-2.5 text-[15px] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
          />
        )}

        <button
          onClick={handleSend}
          disabled={disabled || !text.trim()}
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent)] text-white transition-opacity",
            (disabled || !text.trim()) && "opacity-40"
          )}
        >
          <Send className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
