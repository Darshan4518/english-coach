import { ModeGrid } from "@/components/home/mode-grid";

export default function PracticePage() {
  return (
    <div className="space-y-4 px-4 py-6">
      <h1 className="text-xl font-semibold">Practice</h1>
      <p className="text-sm text-[var(--color-text-muted)]">
        Choose a focus area. Every session still corrects your grammar and asks follow-up questions.
      </p>
      <ModeGrid />
    </div>
  );
}
