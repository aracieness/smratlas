"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";

/** One row of a filterable record list. Plain data so server pages can pass it to the client. */
export interface ListItem {
  id: string;
  href?: string;
  external?: boolean;
  title: string;
  kicker?: string;
  meta?: string;
  summary?: string;
  /** Sort key (ISO-ish date or any string); newest first. */
  sort?: string;
  color?: string;
  badge?: { label: string; color: string };
  chips?: { label: string; href?: string }[];
  /** Facet id → values this item belongs to. */
  facets: Record<string, string[]>;
}

export interface Facet {
  id: string;
  label: string;
  /** value → display label (and optional dot color). */
  options?: Record<string, { label: string; color?: string }>;
  /** Show at most this many options before "show all". */
  top?: number;
}

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
const PAGE = 30;

export function FilterableList({
  items: initial,
  src,
  facets,
  placeholder = "Search…",
  noun = "records",
  dense = false,
}: {
  items?: ListItem[];
  /** Lazy JSON source returning ListItem[] (used for very large lists). */
  src?: string;
  facets: Facet[];
  placeholder?: string;
  noun?: string;
  dense?: boolean;
}) {
  const [items, setItems] = useState<ListItem[] | null>(initial ?? null);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<Record<string, string[]>>({});
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [limit, setLimit] = useState(PAGE);

  useEffect(() => {
    if (initial || !src) return;
    let alive = true;
    fetch(src)
      .then((r) => r.json())
      .then((d: ListItem[]) => alive && setItems(d))
      .catch(() => alive && setItems([]));
    return () => {
      alive = false;
    };
  }, [initial, src]);

  const all = useMemo(() => items ?? [], [items]);
  const matchesExcept = (it: ListItem, skip?: string) =>
    facets.every((f) => f.id === skip || !sel[f.id]?.length || sel[f.id].some((v) => it.facets[f.id]?.includes(v)));

  const shown = useMemo(() => {
    const nq = norm(q.trim());
    return all
      .filter((it) => matchesExcept(it) && (!nq || norm(`${it.title} ${it.kicker ?? ""} ${it.meta ?? ""} ${it.summary ?? ""}`).includes(nq)))
      .sort((a, b) => (b.sort ?? "").localeCompare(a.sort ?? ""));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- matchesExcept reads sel/facets
  }, [all, q, sel, facets]);

  const toggle = (f: string, v: string) => {
    setSel((s) => {
      const cur = s[f] ?? [];
      return { ...s, [f]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] };
    });
    setLimit(PAGE);
  };
  const active = Object.values(sel).reduce((n, v) => n + v.length, 0);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search {noun}</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setLimit(PAGE);
            }}
            placeholder={placeholder}
            className="w-full rounded-xl border border-border bg-surface py-2.5 pr-3 pl-9 text-sm outline-none focus:border-brand-teal"
          />
        </label>
        <p className="text-sm text-muted" aria-live="polite">
          {items ? (
            <>
              <span className="font-semibold text-foreground tabular-nums">{shown.length}</span> of {all.length} {noun}
            </>
          ) : (
            "Loading…"
          )}
          {active > 0 && (
            <button type="button" onClick={() => setSel({})} className="ml-2 inline-flex items-center gap-1 rounded-full bg-surface-2 px-2 py-0.5 text-xs font-medium hover:bg-border">
              Clear {active} filter{active > 1 ? "s" : ""} <X className="size-3" aria-hidden />
            </button>
          )}
        </p>
      </div>

      <div className="mt-4 space-y-3">
        {facets.map((f) => {
          const counts = new Map<string, number>();
          for (const it of all) if (matchesExcept(it, f.id)) for (const v of it.facets[f.id] ?? []) counts.set(v, (counts.get(v) ?? 0) + 1);
          const opts = [...counts.entries()].sort((a, b) => b[1] - a[1]);
          const top = f.top ?? 12;
          const visible = open[f.id] ? opts : opts.slice(0, top);
          if (!opts.length) return null;
          return (
            <div key={f.id} className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 w-full text-[11px] font-semibold tracking-wider text-muted uppercase sm:w-28">{f.label}</span>
              {visible.map(([v, n]) => {
                const o = f.options?.[v];
                const on = sel[f.id]?.includes(v);
                return (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(f.id, v)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${on ? "border-transparent bg-primary text-primary-fg" : "border-border bg-surface hover:border-brand-teal"}`}
                  >
                    {o?.color && <span className="size-2 rounded-full" style={{ backgroundColor: o.color }} aria-hidden />}
                    {o?.label ?? v}
                    <span className="tabular-nums opacity-60">{n}</span>
                  </button>
                );
              })}
              {opts.length > top && (
                <button type="button" onClick={() => setOpen((s) => ({ ...s, [f.id]: !s[f.id] }))} className="link px-1 text-xs font-medium">
                  {open[f.id] ? "Show fewer" : `Show all ${opts.length}`}
                </button>
              )}
            </div>
          );
        })}
      </div>

      <ul className={`card mt-6 divide-y divide-border ${dense ? "text-sm" : ""}`}>
        {shown.slice(0, limit).map((it) => {
          const body = (
            <>
              <span className="mt-1.5 size-2.5 shrink-0 rounded-full" style={{ backgroundColor: it.color ?? "var(--brand-teal)" }} aria-hidden />
              <div className="min-w-0 flex-1">
                {(it.kicker || it.badge) && (
                  <p className="flex flex-wrap items-center gap-2 text-xs text-muted">
                    {it.badge && (
                      <span className="rounded-full px-2 py-px text-[11px] font-semibold text-foreground" style={{ backgroundColor: `color-mix(in srgb, ${it.badge.color} 16%, transparent)` }}>
                        {it.badge.label}
                      </span>
                    )}
                    {it.kicker}
                  </p>
                )}
                <p className={`mt-0.5 font-medium ${it.href ? "group-hover:text-link" : ""}`}>{it.title}</p>
                {it.meta && <p className="mt-0.5 text-xs text-muted">{it.meta}</p>}
                {it.summary && !dense && <p className="mt-1 line-clamp-2 text-sm text-muted">{it.summary}</p>}
              </div>
            </>
          );
          return (
            <li key={it.id}>
              {it.href ? (
                it.external ? (
                  <a href={it.href} target="_blank" rel="noopener" className="group flex gap-3 p-4 hover:bg-surface-2/60">{body}</a>
                ) : (
                  <Link href={it.href} className="group flex gap-3 p-4 hover:bg-surface-2/60">{body}</Link>
                )
              ) : (
                <div className="flex gap-3 p-4">{body}</div>
              )}
            </li>
          );
        })}
        {items && shown.length === 0 && <li className="p-6 text-sm text-muted">No {noun} match these filters.</li>}
        {!items && <li className="p-6 text-sm text-muted">Loading {noun}…</li>}
      </ul>
      {shown.length > limit && (
        <div className="mt-6 text-center">
          <button type="button" onClick={() => setLimit((n) => n + PAGE * 2)} className="btn btn-secondary">
            Show more ({shown.length - limit} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
