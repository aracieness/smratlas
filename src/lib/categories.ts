import type { UpdateCategory } from "@/types/smr";

/** Update category labels/colors — plain module so both server and client components can import it. */
export const CATEGORY_META: Record<UpdateCategory, { label: string; color: string }> = {
  regulatory: { label: "Regulatory", color: "var(--stage-licensing)" },
  construction: { label: "Construction", color: "var(--stage-construction)" },
  milestone: { label: "Milestone", color: "var(--stage-operating)" },
  policy: { label: "Policy", color: "var(--brand-indigo)" },
  agreement: { label: "Agreement", color: "var(--brand-teal)" },
  financing: { label: "Financing", color: "var(--brand-sky)" },
  cancellation: { label: "Cancellation", color: "var(--stage-inactive)" },
  announcement: { label: "Announcement", color: "var(--stage-announced)" },
  development: { label: "Project development", color: "var(--brand-sky)" },
};
