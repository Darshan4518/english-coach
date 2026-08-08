"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, Pin } from "lucide-react";

import {
  fetchConversations,
  fetchFolders,
  fetchBookmarkedMessages,
  updateConversation,
  deleteConversation,
} from "@/features/history/api";

import { useDebounce } from "@/features/history/use-debounce";
import { ConversationRow } from "./conversation-row";
import { BookmarkRow } from "./bookmark-row";
import { cn } from "@/lib/utils";

type ViewTab = "conversations" | "bookmarks";

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 font-mono text-[11px] uppercase tracking-wide",
        active
          ? "bg-[var(--color-accent)] text-white"
          : "bg-[var(--color-surface-2)] text-[var(--color-text-muted)]"
      )}
    >
      {children}
    </button>
  );
}

// The Chat tab's landing view (no ?mode= param) - browse, search, and
// organize past sessions. Starting a fresh practice session still goes
// through Home/Practice's Quick Start cards, or the "New" button here.
export function ConversationHistory() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [tab, setTab] = useState<ViewTab>("conversations");
  const [searchInput, setSearchInput] = useState("");
  const search = useDebounce(searchInput, 300);

  const [activeFolder, setActiveFolder] = useState<string | null>(null);
  const [pinnedOnly, setPinnedOnly] = useState(false);

  const { data: folders } = useQuery({
    queryKey: ["folders"],
    queryFn: fetchFolders,
  });

  const { data: conversations } = useQuery({
    queryKey: [
      "conversations",
      search,
      activeFolder,
      pinnedOnly,
    ],
    queryFn: () =>
      fetchConversations({
        search,
        folder: activeFolder ?? undefined,
        pinnedOnly,
      }),
  });

  const { data: bookmarks } = useQuery({
    queryKey: ["bookmarks"],
    queryFn: fetchBookmarkedMessages,
    enabled: tab === "bookmarks",
  });

  const invalidateConversations = () =>
    queryClient.invalidateQueries({
      queryKey: ["conversations"],
    });

  const invalidateFolders = () =>
    queryClient.invalidateQueries({
      queryKey: ["folders"],
    });

  const handleTogglePin = async (
    id: string,
    currentlyPinned: boolean
  ) => {
    await updateConversation(id, {
      pinned: !currentlyPinned,
    });

    await invalidateConversations();
  };

  const handleSetFolder = async (
    id: string,
    folder: string | null
  ) => {
    await updateConversation(id, {
      folder,
    });

    await invalidateConversations();
    await invalidateFolders();
  };

  const handleDelete = async (id: string) => {
    try {
      /*
       * Delete from the backend first.
       */
      await deleteConversation(id);

      /*
       * Immediately remove the conversation detail cache.
       */
      queryClient.removeQueries({
        queryKey: ["conversation", id],
      });

      /*
       * Refresh the conversation list so the deleted
       * conversation disappears from every active filter.
       */
      await invalidateConversations();

      /*
       * A deleted conversation may also have contained
       * bookmarked messages.
       */
      await queryClient.invalidateQueries({
        queryKey: ["bookmarks"],
      });

      /*
       * If its folder was only used by this conversation,
       * refresh the folder list too.
       */
      await invalidateFolders();
    } catch (error) {
      console.error(
        "Failed to delete conversation:",
        error
      );
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-6 overflow-hidden px-4 pt-3">
      <div className="flex items-center justify-between py-3">
        <div>
          <h1 className="text-lg font-semibold text-[var(--color-text)]">
            Chat History
          </h1>
        </div>

        <button
          onClick={() => router.push("/chat?mode=coach")}
          className="flex h-9 items-center gap-1.5 rounded-full bg-[var(--color-accent)] px-3 font-mono text-[11px] uppercase tracking-wide text-white px-4"
        >
          New
        </button>
      </div>

      <div className="flex gap-1 rounded-full bg-[var(--color-surface-2)] p-1">
        {(["conversations", "bookmarks"] as ViewTab[]).map(
          (t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                "flex-1 rounded-full py-1.5 font-mono text-[11px] uppercase tracking-wide",
                tab === t
                  ? "bg-[var(--color-accent)] text-white"
                  : "text-[var(--color-text-muted)]"
              )}
            >
              {t === "conversations"
                ? "Conversations"
                : "Bookmarks"}
            </button>
          )
        )}
      </div>

      {tab === "conversations" ? (
        <>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />

            <input
              value={searchInput}
              onChange={(e) =>
                setSearchInput(e.target.value)
              }
              placeholder="Search conversations..."
              className="w-full rounded-xl bg-[var(--color-surface-2)] py-2.5 pl-9 pr-4 text-[15px] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 pt-3">
            <FilterChip
              active={!activeFolder && !pinnedOnly}
              onClick={() => {
                setActiveFolder(null);
                setPinnedOnly(false);
              }}
            >
              All
            </FilterChip>

            <FilterChip
              active={pinnedOnly}
              onClick={() => {
                setPinnedOnly(true);
                setActiveFolder(null);
              }}
            >
              <Pin className="h-3 w-3" />
              Pinned
            </FilterChip>

            {folders?.map((f) => (
              <FilterChip
                key={f}
                active={activeFolder === f}
                onClick={() => {
                  setActiveFolder(f);
                  setPinnedOnly(false);
                }}
              >
                {f}
              </FilterChip>
            ))}
          </div>

          <div className="space-y-2">
            {conversations?.length === 0 && (
              <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">
                No conversations found.
              </p>
            )}

            {conversations?.map((c) => (
              <ConversationRow
                key={c._id}
                conversation={c}
                onTogglePin={() =>
                  handleTogglePin(c._id, c.pinned)
                }
                onSetFolder={(folder) =>
                  handleSetFolder(c._id, folder)
                }
                onDelete={() =>
                  handleDelete(c._id)
                }
              />
            ))}
          </div>
        </>
      ) : (
        <div className="space-y-2">
          {bookmarks?.length === 0 && (
            <p className="py-8 text-center text-sm text-[var(--color-text-muted)]">
              Bookmark a correction in chat to see it here.
            </p>
          )}

          {bookmarks?.map((b) => (
            <BookmarkRow
              key={b._id}
              bookmark={b}
            />
          ))}
        </div>
      )}
    </div>
  );
}
