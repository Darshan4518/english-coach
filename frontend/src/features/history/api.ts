
import { apiClient } from "@/lib/api-client";
import type {
  CoachMode,
  Correction,
  ChatMessage,
} from "@/features/chat/types";

export interface ConversationSummary {
  _id: string;
  mode: CoachMode;
  title: string;
  pinned: boolean;
  folder: string | null;
  lastMessageAt: string;
  createdAt: string;
}

export interface BookmarkedMessage {
  _id: string;
  conversationId: string;
  role: "user" | "coach";
  content: string;
  correction?: Correction;
  createdAt: string;
  conversation: {
    _id: string;
    mode: CoachMode;
    title: string;
  } | null;
}

export interface HistoryFilters {
  search?: string;
  folder?: string;
  pinnedOnly?: boolean;
}

export async function fetchConversations(
  filters: HistoryFilters = {}
): Promise<ConversationSummary[]> {
  const params = new URLSearchParams();

  if (filters.search) {
    params.set("search", filters.search);
  }

  if (filters.folder) {
    params.set("folder", filters.folder);
  }

  if (filters.pinnedOnly) {
    params.set("pinned", "true");
  }

  const query = params.toString();

  const { data } = await apiClient.get(
    `/conversations${query ? `?${query}` : ""}`
  );

  return data.conversations;
}

export async function fetchFolders(): Promise<string[]> {
  const { data } = await apiClient.get("/conversations/folders");

  return data.folders;
}

export async function fetchBookmarkedMessages(): Promise<
  BookmarkedMessage[]
> {
  const { data } = await apiClient.get("/conversations/bookmarks");

  return data.messages;
}

export async function updateConversation(
  id: string,
  patch: {
    pinned?: boolean;
    folder?: string | null;
  }
): Promise<ConversationSummary> {
  const { data } = await apiClient.patch(
    `/conversations/${id}`,
    patch
  );

  return data.conversation;
}

export async function deleteConversation(
  id: string
): Promise<{
  success: boolean;
  message: string;
  conversationId: string;
}> {
  const { data } = await apiClient.delete(
    `/conversations/${id}`
  );

  return data;
}

export async function toggleMessageBookmark(
  conversationId: string,
  messageId: string,
  bookmarked: boolean
) {
  const { data } = await apiClient.patch(
    `/conversations/${conversationId}/messages/${messageId}/bookmark`,
    {
      bookmarked,
    }
  );

  return data.message;
}

export interface ConversationDetail {
  conversation: ConversationSummary;
  messages: Array<
    Omit<ChatMessage, "id"> & {
      _id: string;
    }
  >;
}

export async function fetchConversationDetail(
  id: string
): Promise<ConversationDetail> {
  const { data } = await apiClient.get(
    `/conversations/${id}/messages`
  );

  return data;
}

