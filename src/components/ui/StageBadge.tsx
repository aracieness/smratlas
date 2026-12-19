import { STAGES } from "@/data/taxonomy";
import type { ProjectStage } from "@/types/smr";

/**
 * Tinted pill: stage color drives the dot, border and a 14% tint; the label
 * stays in --foreground so it meets contrast in both themes for every stage.
 */
export function StageBadge({ stage, size = "sm" }: { stage: ProjectStage; size?: "sm" | "md" }) {
  const { label, color } = STAGES[stage];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium text-foreground ${
        size === "md" ? "px-3 py-1 text-sm" : "px-2.5 py-0.5 text-xs"
      }`}
      style={{
        backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)`,
        borderColor: `color-mix(in srgb, ${color} 45%, transparent)`,
      }}
    >
      <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden />
      {label}
    </span>
  );
}
