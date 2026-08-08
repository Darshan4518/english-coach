"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { History, ChevronDown } from "lucide-react";
import { ChatBubble } from "./chat-bubble";
import { ChatInput } from "./chat-input";
import { TypingIndicator } from "./typing-indicator";
import { PictureDescriptionPanel } from "./picture-description-panel";
import { useChatSocket } from "@/features/chat/hooks/use-chat-socket";
import { useSpeechSynthesis } from "@/features/chat/hooks/use-speech-synthesis";
import { useSessionTimer } from "@/features/chat/hooks/use-session-timer";
import { MODES } from "@/features/chat/modes";
import type { CoachMode, ChatMessage } from "@/features/chat/types";

interface ActiveChatThreadProps {
  mode: CoachMode;
  initial?: { conversationId: string; messages: ChatMessage[] };
}

// Modes where the coach should speak first rather than waiting on the
// learner to think of an opener - each maps to a natural first message
// that kicks off that mode's flow.
const AI_INITIATED_STARTERS: Partial<Record<CoachMode, string>> = {
  shadowing: "Let's begin shadowing practice.",
  "think-in-english": "Let's begin — ask me something quick.",
};

const NEAR_BOTTOM_THRESHOLD_PX = 300;

// The live chat UI itself - extracted from the page so it can be reused
// for both a fresh mode-based session (/chat?mode=X) and a resumed past
// conversation (/chat/[id]).
export function ActiveChatThread({ mode, initial }: ActiveChatThreadProps) {
  const modeMeta = MODES.find((m) => m.mode === mode) ?? MODES[0];

  const { messages, sendMessage, isStreaming, toggleBookmark } = useChatSocket(mode, initial);
  const { speak } = useSpeechSynthesis();
  const [voiceOutput, setVoiceOutput] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const lastSpokenId = useRef<string | null>(null);

  useSessionTimer(messages.length > 0);

  // Only auto-scroll if the user was already near the bottom - otherwise a
  // new streaming chunk would yank them back down while they're scrolled
  // up rereading earlier messages.
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distanceFromBottom < NEAR_BOTTOM_THRESHOLD_PX) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  useEffect(() => {
    if (!voiceOutput || isStreaming) return;
    const last = messages[messages.length - 1];
    if (last && last.role === "coach" && last.id !== lastSpokenId.current) {
      lastSpokenId.current = last.id;
      speak(last.content);
    }
  }, [messages, isStreaming, voiceOutput, speak]);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollButton(distanceFromBottom > NEAR_BOTTOM_THRESHOLD_PX);
  };

  // How many coach turns have settled - drives which picture is shown
  // (must match the backend's independent calculation of the same count).
  const coachTurnsCompleted = messages.filter((m) => m.role === "coach" && m.correction).length;
  const starter = AI_INITIATED_STARTERS[mode];

  return (
    <div className="flex h-full flex-col">
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2 overflow-hidden">
          <Link
            href="/chat"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-surface-2)] text-[var(--color-text-muted)]"
            aria-label="Chat history"
          >
            <History className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold">{modeMeta.label}</div>
            <div className="truncate text-xs text-[var(--color-text-muted)]">{modeMeta.description}</div>
          </div>
        </div>
        <button
          onClick={() => setVoiceOutput((v) => !v)}
          className={`shrink-0 rounded-full px-3 py-1 font-mono text-[11px] uppercase tracking-wide ${
            voiceOutput
              ? "bg-[var(--color-accent)] text-white"
              : "bg-[var(--color-surface-2)] text-[var(--color-text-muted)]"
          }`}
        >
          🔊 {voiceOutput ? "On" : "Off"}
        </button>
      </header>

      {mode === "picture-description" && <PictureDescriptionPanel turnIndex={coachTurnsCompleted} />}

      <div className="relative min-h-0 flex-1">
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="h-full space-y-3 overflow-y-auto px-3 py-4"
        >
          {messages.length === 0 && (
            <div className="mt-8 text-center">
              <p className="text-sm text-[var(--color-text-muted)]">
                {mode === "picture-description"
                  ? "Describe the picture above in a few sentences to get started."
                  : starter
                    ? "Tap below to get your first prompt."
                    : "Say or type anything to start — I'll correct, explain, and ask you the next question."}
              </p>
              {starter && (
                <button
                  onClick={() => sendMessage(starter)}
                  className="mt-3 rounded-full bg-[var(--color-accent)] px-4 py-2 text-sm font-medium text-white"
                >
                  Get Started
                </button>
              )}
            </div>
          )}
          {messages.map((m) => (
            <ChatBubble key={m.id} message={m} mode={mode} onToggleBookmark={toggleBookmark} />
          ))}
          {isStreaming && messages[messages.length - 1]?.role !== "coach" && <TypingIndicator />}
          <div ref={bottomRef} />
        </div>

        {showScrollButton && (
          <button
            onClick={() => bottomRef.current?.scrollIntoView({ behavior: "smooth" })}
            className="absolute bottom-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[var(--color-surface-2)] text-[var(--color-text)] shadow-lg"
            aria-label="Scroll to latest message"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        )}
      </div>

      <ChatInput onSend={sendMessage} disabled={isStreaming} mode={mode} />
    </div>
  );
}
