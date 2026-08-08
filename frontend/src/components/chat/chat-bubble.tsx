"use client";

import { motion } from "framer-motion";
import { Bookmark } from "lucide-react";
import { CorrectionCard } from "./correction-card";
import { PronunciationPractice } from "./pronunciation-practice";
import { cn } from "@/lib/utils";
import type { ChatMessage, CoachMode } from "@/features/chat/types";

// While a reply is still streaming we only have raw template text (with
// "**"/emoji markers meant for the parser, not the user) - strip that for
// display. Safe on partial/incomplete text since it's just character
// stripping, not structural parsing.
function stripMarkupForStreaming(text: string): string {
  return text
    .replace(/\*\*/g, "")
    .replace(/[❌✅🌟📘📚🎯]/g, "")
    .trim();
}

interface ChatBubbleProps {
  message: ChatMessage;
  mode: CoachMode;
  onToggleBookmark?: (messageId: string, bookmarked: boolean) => void;
}

export function ChatBubble({ message, mode, onToggleBookmark }: ChatBubbleProps) {
  const isUser = message.role === "user";
  const isSettled = !isUser && !!message.correction;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={cn("flex w-full", isUser ? "justify-end" : "justify-start")}
    >
      <div
        className={cn(
          "max-w-[88%] rounded-2xl",
          isUser
            ? "bg-[var(--color-accent)] px-4 py-2.5 text-white rounded-br-sm"
            : "overflow-hidden rounded-bl-sm border border-white/10 bg-[var(--color-surface)]"
        )}
      >
        {isUser ? (
          <p className="text-[15px] leading-relaxed">{message.content}</p>
        ) : isSettled ? (
          <div>
            <div className="flex items-center justify-between gap-2 px-4 pt-3">
              <p className="text-[15px] leading-relaxed">Great attempt.</p>
              {onToggleBookmark && (
                <button
                  onClick={() => onToggleBookmark(message.id, !message.bookmarked)}
                  className={cn(
                    "shrink-0",
                    message.bookmarked ? "text-[var(--color-accent)]" : "text-[var(--color-text-muted)]"
                  )}
                  aria-label={message.bookmarked ? "Remove bookmark" : "Bookmark this correction"}
                >
                  <Bookmark className={cn("h-4 w-4", message.bookmarked && "fill-current")} />
                </button>
              )}
            </div>
            <div className="px-3 pb-3 pt-2">
              <CorrectionCard correction={message.correction!} />
            </div>
            {message.nextQuestion && (
              <>
                <p className="border-t border-white/10 bg-[var(--color-surface-2)] px-4 py-3 text-[15px] leading-relaxed">
                  {message.nextQuestion}
                </p>
                {(mode === "pronunciation" || mode === "shadowing") && (
                  <div className="px-3 pb-3">
                    <PronunciationPractice phrase={message.nextQuestion} autoPlay={mode === "shadowing"} />
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          <p className="whitespace-pre-wrap px-4 py-2.5 font-mono text-[13px] leading-relaxed text-[var(--color-text-muted)]">
            {stripMarkupForStreaming(message.content)}
            <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-[var(--color-accent)] align-middle" />
          </p>
        )}
      </div>
    </motion.div>
  );
}
