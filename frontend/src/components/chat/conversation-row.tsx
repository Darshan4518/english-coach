"use client";

import { useState } from "react";
import Link from "next/link";
import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  Pin,
  FolderPlus,
  Check,
  Trash2,
  X,
} from "lucide-react";

import { MODES } from "@/features/chat/modes";
import type { ConversationSummary } from "@/features/history/api";
import { cn } from "@/lib/utils";

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);

  if (mins < 1) return "just now";

  if (mins < 60) {
    return `${mins}m ago`;
  }

  const hours = Math.floor(mins / 60);

  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.floor(hours / 24);

  if (days < 7) {
    return `${days}d ago`;
  }

  return new Date(iso).toLocaleDateString();
}

interface ConversationRowProps {
  conversation: ConversationSummary;
  onTogglePin: () => void;
  onSetFolder: (folder: string | null) => void;
  onDelete: () => void;
}

export function ConversationRow({
  conversation,
  onTogglePin,
  onSetFolder,
  onDelete,
}: ConversationRowProps) {
  const [editingFolder, setEditingFolder] = useState(false);
  const [folderInput, setFolderInput] = useState(
    conversation.folder ?? ""
  );
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const modeMeta = MODES.find(
    (m) => m.mode === conversation.mode
  );

  const Icon =
    (Icons as unknown as Record<string, LucideIcon>)[
      modeMeta?.icon ?? "MessageCircle"
    ] ?? Icons.MessageCircle;

  const saveFolder = () => {
    onSetFolder(folderInput.trim() || null);
    setEditingFolder(false);
  };

  const handleDeleteClick = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.preventDefault();
    event.stopPropagation();

    setConfirmDelete(true);
  };

  const handleCancelDelete = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.preventDefault();
    event.stopPropagation();

    setConfirmDelete(false);
  };

  const handleConfirmDelete = async (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.preventDefault();
    event.stopPropagation();

    if (isDeleting) return;

    try {
      setIsDeleting(true);
      await onDelete();
    } finally {
      setIsDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <div className="group rounded-xl bg-[var(--color-surface)] transition-colors hover:bg-[var(--color-surface-2)]">
      <div className="flex items-center gap-2 p-3">
        <Link
          href={`/chat/${conversation._id}`}
          className="flex min-w-0 flex-1 items-center gap-3 overflow-hidden"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-surface-2)] text-[var(--color-text-muted)]">
            <Icon className="h-4 w-4" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium text-[var(--color-text)]">
              {conversation.title}
            </div>

            <div className="truncate text-xs text-[var(--color-text-muted)]">
              {modeMeta?.label ?? conversation.mode}
              {" · "}
              {timeAgo(conversation.lastMessageAt)}
              {conversation.folder &&
                ` · ${conversation.folder}`}
            </div>
          </div>
        </Link>

        <button
          type="button"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            setEditingFolder((value) => !value);
          }}
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
            editingFolder
              ? "text-[var(--color-accent)]"
              : "text-[var(--color-text-muted)]"
          )}
          aria-label="Set folder"
        >
          <FolderPlus className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            onTogglePin();
          }}
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
            conversation.pinned
              ? "text-[var(--color-accent)]"
              : "text-[var(--color-text-muted)]"
          )}
          aria-label={
            conversation.pinned ? "Unpin" : "Pin"
          }
        >
          <Pin
            className={cn(
              "h-4 w-4",
              conversation.pinned && "fill-current"
            )}
          />
        </button>

        {!confirmDelete ? (
          <button
            type="button"
            onClick={handleDeleteClick}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--color-text-muted)] transition-colors hover:text-red-400"
            aria-label="Delete conversation"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        ) : (
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={handleCancelDelete}
              disabled={isDeleting}
              className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)]"
              aria-label="Cancel delete"
            >
              <X className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-red-500/10 text-red-400 hover:bg-red-500/20 disabled:opacity-50"
              aria-label="Confirm delete"
            >
              {isDeleting ? (
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-red-400 border-t-transparent" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
            </button>
          </div>
        )}
      </div>

      {editingFolder && (
        <div className="flex items-center gap-2 border-t border-white/10 px-3 pb-3 pt-2">
          <input
            value={folderInput}
            onChange={(event) =>
              setFolderInput(event.target.value)
            }
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                saveFolder();
              }

              if (event.key === "Escape") {
                setEditingFolder(false);
              }
            }}
            placeholder="Folder name (blank to remove)"
            className="flex-1 rounded-lg bg-[var(--color-surface-2)] px-3 py-1.5 text-xs text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent)]"
          />

          <button
            type="button"
            onClick={saveFolder}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent)] text-white"
            aria-label="Save folder"
          >
            <Check className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
