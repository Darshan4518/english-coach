"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { ActiveChatThread } from "@/components/chat/active-chat-thread";
import { fetchConversationDetail } from "@/features/history/api";
import type { ChatMessage } from "@/features/chat/types";

export default function ConversationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["conversation", id],
    queryFn: () => fetchConversationDetail(id),
  });

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-[var(--color-text-muted)]">
        Loading conversation...
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center text-sm text-[var(--color-text-muted)]">
        Couldn&apos;t load this conversation.
      </div>
    );
  }

  const messages: ChatMessage[] = data.messages.map((m) => ({
    id: m._id,
    role: m.role,
    content: m.content,
    correction: m.correction,
    nextQuestion: m.nextQuestion,
    bookmarked: m.bookmarked,
    createdAt: m.createdAt,
  }));

  return (
    <ActiveChatThread
      key={id}
      mode={data.conversation.mode}
      initial={{ conversationId: data.conversation._id, messages }}
    />
  );
}
