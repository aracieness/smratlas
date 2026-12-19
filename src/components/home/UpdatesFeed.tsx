"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";
import type { UpdateCategory } from "@/types/smr";
import type { UpdateItem } from "@/components/updates/UpdatesTimeline";
import { CATEGORY_META } from "@/lib/categories";
import { formatDate } from "@/lib/rows-core";


const FILTERS: { id: "all" | "regulatory" | "policy" | "milestones"; label: string; match: (c: UpdateCategory) => boolean }[] = [
  { id: "all", label: "All", match: () => true },
  { id: "regulatory", label: "Regulatory", match: (c) => c === "regulatory" },
  { id: "policy", label: "Policy & deals", match: (c) => c === "policy" || c === "agreement" || c === "financing" },
  { id: "milestones", label: "Milestones", match: (c) => c === "milestone" || c === "construction" || c === "cancellation" },
];


export function UpdatesFeed({ updates }: { updates: UpdateItem[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const active = FILTERS.find((f) => f.id === filter)!;
  const shown = updates.filter((u) => active.match(u.category)).slice(0, 6);

  return (
    <div className="card overflow-hidden">
      <div role="tablist" aria-label="Filter updates" className="flex gap-1 overflow-x-auto border-b border-border p-1.5">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            role="tab"
            aria-selected={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              filter === f.id ? "bg-primary text-primary-fg" : "text-muted hover:bg-surface-2 hover:text-foreground"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
      <ol className="relative px-5 py-2">
        <span className="absolute top-5 bottom-5 left-[25px] w-px bg-border" aria-hidden />
        {shown.map((u) => {
          const cat = CATEGORY_META[u.category];
          return (
            <li key={u.slug} className="relative flex gap-4 py-3">
              <span
                className="relative z-10 mt-1 size-[11px] shrink-0 rounded-full ring-4 ring-surface"
                style={{ backgroundColor: cat.color }}
                aria-hidden
              />
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted">
                  <time dateTime={u.date}>{formatDate(u.date)}</time>
                  {u.countries[0] && <span>{u.countries.map((c) => c.name).slice(0, 2).join(", ")}</span>}
                  <span
                    className="rounded px-1.5 py-px text-[10px] font-semibold tracking-wide text-foreground uppercase"
                    style={{ backgroundColor: `color-mix(in srgb, ${cat.color} 16%, transparent)` }}
                  >
                    {cat.label}
                  </span>
                </p>
                <p className="mt-1 text-sm font-medium leading-snug">{u.title}</p>
                <p className="mt-1 flex flex-wrap gap-x-3 text-xs">
                  {u.href && (
                    <Link href={u.href} className="link inline-flex items-center gap-1">
                      Details <ArrowRight className="size-3" aria-hidden />
                    </Link>
                  )}
                  {u.projects.slice(0, 1).map((p) => (
                    <Link key={p.slug} href={`/projects/${p.slug}`} className="link">{p.name}</Link>
                  ))}
                  {u.sourceUrl && (
                    <a href={u.sourceUrl} target="_blank" rel="noopener" className="link inline-flex items-center gap-1">
                      {u.sourcePublisher ?? "Source"}
                      <ExternalLink className="size-3" aria-hidden />
                    </a>
                  )}
                </p>
              </div>
            </li>
          );
        })}
        {shown.length === 0 && <li className="py-6 text-sm text-muted">No updates in this category yet.</li>}
      </ol>
    </div>
  );
}
