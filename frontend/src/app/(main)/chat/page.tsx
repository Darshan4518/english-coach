"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ConversationHistory } from "@/components/chat/conversation-history";
import { ActiveChatThread } from "@/components/chat/active-chat-thread";
import type { CoachMode } from "@/features/chat/types";

// No ?mode= param -> history list (the Chat tab's landing view).
// ?mode=X -> a fresh practice session in that mode.
function ChatPageInner() {
  const params = useSearchParams();
  const modeParam = params.get("mode");

  if (!modeParam) {
    return <ConversationHistory />;
  }

  return <ActiveChatThread key={modeParam} mode={modeParam as CoachMode} />;
}

export default function ChatPage() {
  return (
    <Suspense fallback={null}>
      <ChatPageInner />
    </Suspense>
  );
}