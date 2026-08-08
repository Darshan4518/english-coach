"use client";

import { PICTURE_SCENE_META, PictureSceneSvg } from "@/features/chat/picture-scenes";

// turnIndex is "how many coach turns have completed" - same value the
// backend uses independently to pick which reference description to grade
// against, so the picture shown here always matches what's being evaluated.
export function PictureDescriptionPanel({ turnIndex }: { turnIndex: number }) {
  const scene = PICTURE_SCENE_META[turnIndex % PICTURE_SCENE_META.length];

  return (
    <div className="mx-3 mt-3 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[var(--color-surface)]">
      <PictureSceneSvg id={scene.id} />
      <div className="px-3 py-2 text-center text-xs text-[var(--color-text-muted)]">
        Describe what you see — {scene.title}
      </div>
    </div>
  );
}
