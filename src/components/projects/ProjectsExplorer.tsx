"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowDownUp, Columns3, Download, Map as MapIcon, Search, SlidersHorizontal, X } from "lucide-react";
import {
  activeFilterCount,
  applyFilters,
  downloadCsv,
  EMPTY_FILTERS,
  filtersFromParams,
  filtersToQuery,
  formatDate,
  rowsToCsv,
  type FilterKey,
  type ProjectFilters,
  type ProjectRow,
  BASIS_LABEL,
  formatMWe,
  rowPlantMWe,
  scopeLabel,
} from "@/lib/rows-core";
import type { Facets } from "@/lib/rows";
import { KPI_GROUPS } from "@/data/taxonomy";
import { StageBadge } from "@/components/ui/StageBadge";
import { FilterPanel } from "./FilterPanel";

const MAX_COMPARE = 4;
const STAGE_RANK = Object.fromEntries(KPI_GROUPS.map((g, i) => [g.id, i]));

type SortKey = "name" | "stage" | "mwe" | "cod" | "country";
const SORTS: { id: SortKey; label: string }[] = [
  { id: "stage", label: "Stage" },
  { id: "mwe", label: "Capacity" },
  { id: "cod", label: "Target operation" },
  { id: "name", label: "Name" },
  { id: "country", label: "Country" },
];

function sortRows(rows: ProjectRow[], key: SortKey, desc: boolean) {
  const dir = desc ? -1 : 1;
  const val = (r: ProjectRow): string | number => {
    switch (key) {
      case "name": return r.name;
      case "country": return r.countryName;
      case "stage": return STAGE_RANK[r.kpiGroup];
      case "mwe": return r.capacityMWe ?? -1;
      case "cod": return r.commercialOperation ?? "9999";
    }
  };
  return [...rows].sort((a, b) => {
    const x = val(a), y = val(b);
    const c = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
    return c * dir || a.name.localeCompare(b.name);
  });
}

interface Props {
  rows: ProjectRow[];
  facets: Facets;
  initial: ProjectFilters;
  /** False for the prerendered fallback: renders the full list without touching the URL. */
  interactive: boolean;
}

export function ProjectsExplorer({ rows, facets, initial, interactive }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [filters, setFilters] = useState<ProjectFilters>(initial);
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({ key: "stage", desc: false });
  const [compare, setCompare] = useState<string[]>([]);
  const [mobileFilters, setMobileFilters] = useState(false);

  const update = (next: ProjectFilters) => {
    setFilters(next);
    if (interactive) router.replace(`${pathname}${filtersToQuery(next)}`, { scroll: false });
  };
  const toggle = (key: FilterKey, id: string) =>
    update({ ...filters, [key]: filters[key].includes(id) ? filters[key].filter((x) => x !== id) : [...filters[key], id] });

  const filtered = useMemo(() => applyFilters(rows, filters), [rows, filters]);
  const sorted = useMemo(() => sortRows(filtered, sort.key, sort.desc), [filtered, sort]);
  const stageCounts = useMemo(() => {
    // Counts reflect every filter except stage itself, so users see what a stage click would yield.
    const base = applyFilters(rows, { ...filters, stage: [] });
    return base.reduce<Record<string, number>>((m, r) => ((m[r.kpiGroup] = (m[r.kpiGroup] ?? 0) + 1), m), {});
  }, [rows, filters]);
  const totalMWe = filtered.reduce((n, r) => n + (rowPlantMWe(r) ?? 0), 0);
  const active = activeFilterCount(filters);

  const toggleCompare = (slug: string) =>
    setCompare((c) => (c.includes(slug) ? c.filter((s) => s !== slug) : c.length < MAX_COMPARE ? [...c, slug] : c));

  const exportCsv = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCsv(rowsToCsv(sorted), `smr-atlas-projects${active ? "-filtered" : ""}-${stamp}.csv`);
  };

  const sortHeader = (key: SortKey, label: string, align: "left" | "right" = "left") => (
    <th scope="col" className={`px-3 py-3 font-medium ${align === "right" ? "text-right" : "text-left"}`} aria-sort={sort.key === key ? (sort.desc ? "descending" : "ascending") : "none"}>
      <button
        type="button"
        onClick={() => setSort((s) => ({ key, desc: s.key === key ? !s.desc : key === "mwe" }))}
        className={`inline-flex items-center gap-1 hover:text-foreground ${sort.key === key ? "text-foreground" : ""}`}
      >
        {label}
        <ArrowDownUp className={`size-3 ${sort.key === key ? "text-link" : "opacity-40"}`} aria-hidden />
      </button>
    </th>
  );

  const panel = (
    <FilterPanel filters={filters} facets={facets} stageCounts={stageCounts} onToggle={toggle} onClear={() => update(EMPTY_FILTERS)} activeCount={active} />
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[17rem_1fr]">
      {/* Sidebar filters (desktop) */}
      <aside className="hidden lg:block">
        <div className="card sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto p-5">{panel}</div>
      </aside>

      <div className="min-w-0">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative min-w-56 flex-1">
            <span className="sr-only">Search projects</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              type="search"
              value={filters.q}
              onChange={(e) => update({ ...filters, q: e.target.value })}
              placeholder="Search name, site, design, developer…"
              className="w-full rounded-lg border border-border bg-surface py-2.5 pr-3 pl-9 text-sm placeholder:text-muted focus:border-ring focus:outline-none"
            />
          </label>
          <button type="button" onClick={() => setMobileFilters(true)} className="btn btn-secondary lg:hidden">
            <SlidersHorizontal className="size-4" aria-hidden /> Filters {active > 0 && `(${active})`}
          </button>
          <label className="flex items-center gap-2 text-sm text-muted">
            Sort
            <select
              value={sort.key}
              onChange={(e) => setSort({ key: e.target.value as SortKey, desc: e.target.value === "mwe" })}
              className="rounded-lg border border-border bg-surface px-2.5 py-2 text-sm text-foreground focus:border-ring focus:outline-none"
            >
              {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
          <button type="button" onClick={exportCsv} className="btn btn-secondary" disabled={!sorted.length}>
            <Download className="size-4" aria-hidden /> CSV
          </button>
          <Link href={`/map${filtersToQuery(filters)}`} className="btn btn-secondary">
            <MapIcon className="size-4" aria-hidden /> Map
          </Link>
        </div>

        {/* Summary + active chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          <p className="text-muted" aria-live="polite">
            <span className="font-semibold text-foreground tabular-nums">{sorted.length}</span> of {rows.length} projects ·{" "}
            <span className="font-semibold text-foreground tabular-nums">{Math.round(totalMWe).toLocaleString("en-US")}</span> MWe recorded
          </p>
          {(["stage", "country", "family", "coolant", "company"] as FilterKey[]).flatMap((k) =>
            filters[k].map((id) => {
              const label = k === "stage" ? KPI_GROUPS.find((g) => g.id === id)?.label : facets[k as Exclude<FilterKey, "stage">]?.find((o) => o.id === id)?.label;
              return (
                <button key={`${k}-${id}`} type="button" onClick={() => toggle(k, id)} className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-medium hover:bg-border">
                  {label ?? id} <X className="size-3" aria-label="Remove filter" />
                </button>
              );
            }),
          )}
        </div>

        {/* Table (md+) */}
        <div className="card mt-4 hidden overflow-hidden md:block">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-surface-2 text-xs text-muted">
                <tr>
                  <th scope="col" className="w-10 px-3 py-3"><span className="sr-only">Compare</span></th>
                  {sortHeader("name", "Project")}
                  {sortHeader("stage", "Stage")}
                  {sortHeader("country", "Country")}
                  <th scope="col" className="px-3 py-3 text-left font-medium">Design</th>
                  {sortHeader("mwe", "MWe", "right")}
                  {sortHeader("cod", "Operation", "right")}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {sorted.map((r) => {
                  const checked = compare.includes(r.slug);
                  const disabled = !checked && compare.length >= MAX_COMPARE;
                  return (
                    <tr key={r.slug} className={`transition-colors hover:bg-surface-2/60 ${checked ? "bg-[color-mix(in_srgb,var(--brand-teal)_8%,transparent)]" : ""}`}>
                      <td className="px-3 py-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={disabled}
                          onChange={() => toggleCompare(r.slug)}
                          aria-label={`Compare ${r.name}`}
                          title={disabled ? `Compare up to ${MAX_COMPARE} projects` : "Add to comparison"}
                          className="size-4 accent-[var(--brand-teal)]"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <Link href={`/projects/${r.slug}`} className="font-medium hover:text-link">{r.name}</Link>
                        <div className="text-xs text-muted">{r.site}{r.owners.length ? ` · ${r.owners.join(", ")}` : ""}</div>
                      </td>
                      <td className="px-3 py-3"><StageBadge stage={r.stage} /></td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <span className="mr-1.5 rounded border border-border px-1 font-mono text-[10px] text-muted">{r.countryCode}</span>
                        {r.countryName}
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-medium">{r.designName}</div>
                        <div className="text-xs text-muted">{r.familyLabel}{r.units != null ? ` · ${r.units} ${r.units === 1 ? "unit" : "units"}` : ""}</div>
                      </td>
                      <td className="px-3 py-3 text-right font-medium tabular-nums" title={r.capacityMWe != null ? `Basis: ${BASIS_LABEL[r.capacityBasis]}${scopeLabel(r) ? `, ${scopeLabel(r)}` : ""}` : "Not recorded"}>
                        {r.capacityMWe != null ? r.capacityMWe.toLocaleString("en-US") : <span className="text-muted">—</span>}
                        {scopeLabel(r) && r.capacityMWe != null && <div className="text-[10px] font-normal text-muted">{scopeLabel(r)}</div>}
                      </td>
                      <td className="px-3 py-3 text-right whitespace-nowrap tabular-nums text-muted">{formatDate(r.commercialOperation)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Cards (mobile) */}
        <ul className="mt-4 space-y-3 md:hidden">
          {sorted.map((r) => (
            <li key={r.slug} className="card p-4">
              <div className="flex items-start justify-between gap-3">
                <StageBadge stage={r.stage} />
                <label className="flex items-center gap-1.5 text-xs text-muted">
                  <input
                    type="checkbox"
                    checked={compare.includes(r.slug)}
                    disabled={!compare.includes(r.slug) && compare.length >= MAX_COMPARE}
                    onChange={() => toggleCompare(r.slug)}
                    className="size-4 accent-[var(--brand-teal)]"
                  />
                  Compare
                </label>
              </div>
              <Link href={`/projects/${r.slug}`} className="mt-2 block font-semibold hover:text-link">{r.name}</Link>
              <p className="text-xs text-muted">{r.site} · {r.countryName}</p>
              <p className="mt-2 text-xs">
                {r.designName}{r.units != null ? ` · ${r.units} ${r.units === 1 ? "unit" : "units"}` : ""} · <span className="font-semibold">{formatMWe(r.capacityMWe)}</span>{scopeLabel(r) && r.capacityMWe != null ? ` ${scopeLabel(r)}` : ""}
              </p>
            </li>
          ))}
        </ul>

        {sorted.length === 0 && (
          <div className="card mt-4 p-10 text-center">
            <p className="font-medium">No projects match these filters.</p>
            <button type="button" onClick={() => update(EMPTY_FILTERS)} className="link mt-2 text-sm">Clear all filters</button>
          </div>
        )}
      </div>

      {/* Compare tray */}
      {compare.length > 0 && (
        <div className="fixed inset-x-0 bottom-4 z-40 px-4">
          <div className="card mx-auto flex max-w-3xl flex-wrap items-center gap-3 border-brand-teal p-3 pl-4 shadow-lg">
            <Columns3 className="size-5 text-brand-teal" aria-hidden />
            <span className="text-sm font-medium">Compare {compare.length}/{MAX_COMPARE}</span>
            <ul className="flex min-w-0 flex-1 flex-wrap gap-1.5">
              {compare.map((slug) => {
                const r = rows.find((x) => x.slug === slug)!;
                return (
                  <li key={slug}>
                    <button type="button" onClick={() => toggleCompare(slug)} className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-1 text-xs font-medium hover:bg-border">
                      <span className="size-2 rounded-full" style={{ backgroundColor: r.stageColor }} aria-hidden />
                      {r.shortName} <X className="size-3" aria-label={`Remove ${r.shortName}`} />
                    </button>
                  </li>
                );
              })}
            </ul>
            <button type="button" onClick={() => setCompare([])} className="text-xs text-muted hover:text-foreground">Clear</button>
            <Link
              href={`/projects/compare?ids=${compare.join(",")}`}
              aria-disabled={compare.length < 2}
              className={`btn btn-primary ${compare.length < 2 ? "pointer-events-none opacity-50" : ""}`}
            >
              Compare
            </Link>
          </div>
        </div>
      )}

      {/* Mobile filter drawer */}
      {mobileFilters && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <button type="button" className="absolute inset-0 bg-black/40" onClick={() => setMobileFilters(false)} aria-label="Close filters" />
          <div className="absolute inset-y-0 right-0 w-[min(22rem,90vw)] overflow-y-auto bg-surface p-5 shadow-xl">
            <div className="mb-4 flex justify-end">
              <button type="button" onClick={() => setMobileFilters(false)} className="btn btn-primary">
                Show {sorted.length} projects
              </button>
            </div>
            {panel}
          </div>
        </div>
      )}
    </div>
  );
}

/** Reads URL filters; must sit inside <Suspense> (see /projects page). */
export function ProjectsExplorerFromUrl(props: Omit<Props, "initial" | "interactive">) {
  const params = useSearchParams();
  return <ProjectsExplorer {...props} initial={filtersFromParams(params)} interactive />;
}
