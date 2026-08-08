"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getSocket } from "@/lib/socket";
import { useAuthStore } from "@/features/auth/store";
import { toggleMessageBookmark } from "@/features/history/api";
import type { CoachMode, ChatMessage } from "@/features/chat/types";

interface InitialThread {
  conversationId: string;
  messages: ChatMessage[];
}

interface ChatDoneMessage {
  _id?: string;
  id?: string;
  role: "coach";
  content: string;
  correction?: ChatMessage["correction"];
  nextQuestion?: ChatMessage["nextQuestion"];
  bookmarked?: boolean;
  createdAt?: string;
}

export function useChatSocket(
  mode: CoachMode,
  initial?: InitialThread
) {
  const token = useAuthStore((s) => s.token);

  const [messages, setMessages] = useState<ChatMessage[]>(
    initial?.messages ?? []
  );

  const [isStreaming, setIsStreaming] = useState(false);

  const [conversationId, setConversationId] = useState<string | undefined>(
    initial?.conversationId
  );

  // Temporary ID used while the coach response is streaming.
  const streamingIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!token) return;

    const socket = getSocket(token);

    socket.connect();

    const handleChunk = ({
      conversationId: cid,
      delta,
    }: {
      conversationId: string;
      delta: string;
    }) => {
      setConversationId((prev) => prev ?? cid);

      setMessages((prev) => {
        const streamingId = streamingIdRef.current;

        // Continue updating the existing streaming coach message.
        if (streamingId) {
          const existing = prev.some((m) => m.id === streamingId);

          if (existing) {
            return prev.map((m) =>
              m.id === streamingId
                ? {
                    ...m,
                    content: m.content + delta,
                  }
                : m
            );
          }
        }

        // No streaming message exists yet.
        // Create one immediately.
        const id = `streaming-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}`;

        streamingIdRef.current = id;

        return [
          ...prev,
          {
            id,
            role: "coach",
            content: delta,
            createdAt: new Date().toISOString(),
          },
        ];
      });

      setIsStreaming(true);
    };

    const handleDone = ({
      conversationId: cid,
      message,
    }: {
      conversationId: string;
      message: ChatDoneMessage;
    }) => {
      setConversationId(cid);

      setMessages((prev) => {
        const finalId = message._id ?? message.id ?? `coach-${Date.now()}`;

        const finalMessage: ChatMessage = {
          id: finalId,
          role: "coach",
          content: message.content,
          correction: message.correction,
          nextQuestion: message.nextQuestion,
          bookmarked: message.bookmarked,
          createdAt:
            message.createdAt ?? new Date().toISOString(),
        };

        const streamingId = streamingIdRef.current;

        /*
         * Normal streaming flow:
         *
         * user message
         *      ↓
         * chat:chunk
         *      ↓
         * temporary coach message
         *      ↓
         * chat:done
         *      ↓
         * replace temporary message with saved DB message
         */
        if (streamingId) {
          const streamingMessageExists = prev.some(
            (m) => m.id === streamingId
          );

          if (streamingMessageExists) {
            return prev.map((m) =>
              m.id === streamingId ? finalMessage : m
            );
          }
        }

        /*
         * Important fix:
         *
         * chat:done can arrive without chat:chunk.
         *
         * Previously the code only used map(), which meant that when
         * streamingIdRef.current was null, nothing was added to the UI.
         *
         * Now we check whether the final message already exists and
         * append it when necessary.
         */
        const alreadyExists = prev.some(
          (m) => m.id === finalMessage.id
        );

        if (alreadyExists) {
          return prev.map((m) =>
            m.id === finalMessage.id ? finalMessage : m
          );
        }

        return [...prev, finalMessage];
      });

      streamingIdRef.current = null;
      setIsStreaming(false);
    };

    const handleError = () => {
      setIsStreaming(false);
      streamingIdRef.current = null;
    };

    socket.on("chat:chunk", handleChunk);
    socket.on("chat:done", handleDone);
    socket.on("chat:error", handleError);

    return () => {
      socket.off("chat:chunk", handleChunk);
      socket.off("chat:done", handleDone);
      socket.off("chat:error", handleError);
      socket.disconnect();
    };
  }, [token]);

  const sendMessage = useCallback(
    (text: string) => {
      if (!token || !text.trim()) return;

      const socket = getSocket(token);

      /*
       * Reset any stale streaming ID before starting a new message.
       * This prevents a new assistant response from accidentally
       * modifying an old streaming message.
       */
      streamingIdRef.current = null;

      const userMessage: ChatMessage = {
        id: `user-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}`,
        role: "user",
        content: text.trim(),
        createdAt: new Date().toISOString(),
      };

      // Optimistically render the user's message immediately.
      setMessages((prev) => [...prev, userMessage]);

      setIsStreaming(true);

      socket.emit("chat:send", {
        conversationId,
        mode,
        text: text.trim(),
      });
    },
    [token, conversationId, mode]
  );

  // Optimistic bookmark update with rollback on failure.
  const toggleBookmark = useCallback(
    async (messageId: string, bookmarked: boolean) => {
      if (!conversationId) return;

      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId
            ? {
                ...m,
                bookmarked,
              }
            : m
        )
      );

      try {
        await toggleMessageBookmark(
          conversationId,
          messageId,
          bookmarked
        );
      } catch {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId
              ? {
                  ...m,
                  bookmarked: !bookmarked,
                }
              : m
          )
        );
      }
    },
    [conversationId]
  );

  return {
    messages,
    sendMessage,
    isStreaming,
    conversationId,
    toggleBookmark,
  };
}
