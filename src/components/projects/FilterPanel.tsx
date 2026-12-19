"use client";

import { useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { KPI_GROUPS } from "@/data/taxonomy";
import { COOLANT_LABEL, type FilterKey, type ProjectFilters } from "@/lib/rows-core";
import type { Facets } from "@/lib/rows";

type Option = { id: string; label: string; count?: number; color?: string };

function Group({
  title,
  options,
  selected,
  onToggle,
  collapsible = false,
}: {
  title: string;
  options: Option[];
  selected: string[];
  onToggle: (id: string) => void;
  collapsible?: boolean;
}) {
  const [expanded, setExpanded] = useState(!collapsible);
  const visible = expanded ? options : options.slice(0, 6);
  return (
    <fieldset className="border-t border-border pt-4 first:border-t-0 first:pt-0">
      <legend className="mb-2.5 flex w-full items-center justify-between text-xs font-semibold tracking-wider text-muted uppercase">
        {title}
        {selected.length > 0 && <span className="rounded-full bg-primary px-1.5 text-[10px] text-primary-fg">{selected.length}</span>}
      </legend>
      <div className="flex flex-wrap gap-1.5">
        {visible.map((o) => {
          const on = selected.includes(o.id);
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(o.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                on
                  ? "border-transparent text-foreground"
                  : "border-border bg-surface text-muted hover:border-brand-teal hover:text-foreground"
              }`}
              style={
                on
                  ? { backgroundColor: `color-mix(in srgb, ${o.color ?? "var(--brand-blue)"} 20%, transparent)`, boxShadow: `inset 0 0 0 1.5px ${o.color ?? "var(--brand-blue)"}` }
                  : undefined
              }
            >
              {o.color && <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: o.color }} aria-hidden />}
              {o.label}
              {o.count !== undefined && <span className="tabular-nums opacity-70">{o.count}</span>}
            </button>
          );
        })}
      </div>
      {collapsible && options.length > 6 && (
        <button type="button" onClick={() => setExpanded((e) => !e)} className="link mt-2 inline-flex items-center gap-1 text-xs">
          {expanded ? "Show less" : `Show all ${options.length}`}
          <ChevronDown className={`size-3 transition-transform ${expanded ? "rotate-180" : ""}`} aria-hidden />
        </button>
      )}
    </fieldset>
  );
}

export function FilterPanel({
  filters,
  facets,
  stageCounts,
  onToggle,
  onClear,
  activeCount,
}: {
  filters: ProjectFilters;
  facets: Facets;
  stageCounts: Record<string, number>;
  onToggle: (key: FilterKey, id: string) => void;
  onClear: () => void;
  activeCount: number;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Filters</h2>
        {activeCount > 0 && (
          <button type="button" onClick={onClear} className="link inline-flex items-center gap-1 text-xs font-medium">
            <X className="size-3" aria-hidden /> Clear all
          </button>
        )}
      </div>
      <Group
        title="Stage"
        options={KPI_GROUPS.map((g) => ({ id: g.id, label: g.label, color: g.color, count: stageCounts[g.id] ?? 0 }))}
        selected={filters.stage}
        onToggle={(id) => onToggle("stage", id)}
      />
      <Group title="Country" options={facets.country} selected={filters.country} onToggle={(id) => onToggle("country", id)} collapsible />
      <Group title="Reactor type" options={facets.family} selected={filters.family} onToggle={(id) => onToggle("family", id)} />
      <Group
        title="Coolant"
        options={facets.coolant.map((c) => ({ ...c, label: COOLANT_LABEL[c.id] ?? c.label }))}
        selected={filters.coolant}
        onToggle={(id) => onToggle("coolant", id)}
      />
      <Group title="Developer" options={facets.company} selected={filters.company} onToggle={(id) => onToggle("company", id)} collapsible />
    </div>
  );
}
