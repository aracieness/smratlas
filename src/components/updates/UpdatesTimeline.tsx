"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { CATEGORY_META } from "@/lib/categories";
import { formatDate } from "@/lib/rows-core";
import type { UpdateCategory } from "@/types/smr";

export interface UpdateItem {
  slug: string;
  date: string;
  precision: "day" | "month" | "quarter" | "year" | "decade";
  title: string;
  summary: string;
  category: UpdateCategory;
  /** Internal record page (agreement, policy) when the update has one. */
  href?: string;
  sourceUrl?: string;
  sourcePublisher?: string;
  countries: { code: string; name: string; slug: string }[];
  projects: { slug: string; name: string }[];
}

const PAGE = 40;
const MONTH = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

function Timeline({ items, category, country, setParam }: {
  items: UpdateItem[];
  category: string | null;
  country: string | null;
  setParam?: (k: "category" | "country", v: string | null) => void;
}) {
  const cats = (Object.keys(CATEGORY_META) as UpdateCategory[])
    .map((c) => [c, items.filter((u) => u.category === c).length] as const)
    .filter(([, n]) => n);
  const countries = [...new Map(items.flatMap((u) => u.countries).map((c) => [c.code, c])).values()].sort((a, b) => a.name.localeCompare(b.name));
  const [limit, setLimit] = useState(PAGE);
  const matched = items.filter((u) => (!category || u.category === category) && (!country || u.countries.some((c) => c.code === country)));
  const shown = setParam ? matched.slice(0, limit) : matched.slice(0, PAGE);

  // Group by month; coarser precisions (quarter, year, decade) get a year bucket.
  const groups = new Map<string, UpdateItem[]>();
  for (const u of shown) {
    const key = /^\d{4}-\d{2}/.test(u.date) && (u.precision === "day" || u.precision === "month") ? MONTH.format(new Date(`${u.date.slice(0, 7)}-01T00:00:00Z`)) : u.date.slice(0, 4);
    groups.set(key, [...(groups.get(key) ?? []), u]);
  }

  const chip = (on: boolean) =>
    `inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
      on ? "border-transparent bg-primary text-primary-fg" : "border-border bg-surface text-muted hover:border-brand-teal hover:text-foreground"
    }`;

  return (
    <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
      <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
        <div>
          <h2 className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">Category</h2>
          <div className="flex flex-wrap gap-1.5 lg:flex-col lg:items-start">
            <button type="button" aria-pressed={!category} className={chip(!category)} onClick={() => setParam?.("category", null)}>
              All <span className="tabular-nums opacity-70">{items.length}</span>
            </button>
            {cats.map(([c, n]) => (
              <button key={c} type="button" aria-pressed={category === c} className={chip(category === c)} onClick={() => setParam?.("category", category === c ? null : c)}>
                <span className="size-2 rounded-full" style={{ backgroundColor: CATEGORY_META[c].color }} aria-hidden />
                {CATEGORY_META[c].label} <span className="tabular-nums opacity-70">{n}</span>
              </button>
            ))}
          </div>
        </div>
        <label className="block">
          <span className="mb-2 block text-xs font-semibold tracking-wide text-muted uppercase">Country</span>
          <select
            value={country ?? ""}
            onChange={(e) => setParam?.("country", e.target.value || null)}
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          >
            <option value="">All countries</option>
            {countries.map((c) => (
              <option key={c.code} value={c.code}>{c.name}</option>
            ))}
          </select>
        </label>
      </aside>

      <div>
        <p className="mb-4 text-sm text-muted" aria-live="polite">
          {matched.length} of {items.length} updates
        </p>
        {matched.length === 0 && <p className="card p-6 text-sm text-muted">No updates match these filters.</p>}
        <ol className="space-y-8">
          {[...groups].map(([month, us]) => (
            <li key={month}>
              <h2 className="sticky top-16 z-10 -mx-1 mb-3 bg-background/90 px-1 py-1 text-sm font-semibold text-muted backdrop-blur">{month}</h2>
              <ol className="relative space-y-4 border-l-2 border-border pl-6">
                {us.map((u) => {
                  const cat = CATEGORY_META[u.category];
                  return (
                    <li key={u.slug} id={u.slug} className="relative scroll-mt-28">
                      <span className="absolute top-5 -left-[31px] size-3.5 rounded-full ring-4 ring-background" style={{ backgroundColor: cat.color }} aria-hidden />
                      <article className="card p-5">
                        <p className="flex flex-wrap items-center gap-2 text-xs text-muted">
                          <time dateTime={u.date} className="font-medium text-foreground">{formatDate(u.date)}</time>
                          <span className="rounded-full px-2 py-0.5 font-semibold" style={{ backgroundColor: `color-mix(in srgb, ${cat.color} 16%, transparent)` }}>{cat.label}</span>
                          {u.countries.map((c) => (
                            <Link key={c.code} href={`/countries/${c.slug}`} className="rounded border border-border px-1 font-mono text-[10px] hover:text-link">{c.code}</Link>
                          ))}
                        </p>
                        <h3 className="mt-2 text-base font-semibold">{u.href ? <Link href={u.href} className="hover:text-link">{u.title}</Link> : u.title}</h3>
                        <p className="mt-1 text-sm text-foreground/85">{u.summary}</p>
                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                          {u.projects.map((p) => (
                            <Link key={p.slug} href={`/projects/${p.slug}`} className="link">{p.name}</Link>
                          ))}
                          {u.sourceUrl && (
                            <a href={u.sourceUrl} target="_blank" rel="noopener" className="ml-auto inline-flex items-center gap-1 text-muted hover:text-link">
                              Source: {u.sourcePublisher} <ExternalLink className="size-3" aria-hidden />
                            </a>
                          )}
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ol>
            </li>
          ))}
        </ol>
        {setParam && matched.length > limit && (
          <div className="mt-8 text-center">
            <button type="button" onClick={() => setLimit((n) => n + PAGE * 2)} className="btn btn-secondary">
              Show older updates ({matched.length - limit} remaining)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function UpdatesTimelineStatic({ items }: { items: UpdateItem[] }) {
  return <Timeline items={items} category={null} country={null} />;
}

/** Reads ?category= and ?country= from the URL; must be inside <Suspense>. */
export function UpdatesTimeline({ items }: { items: UpdateItem[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const setParam = (k: "category" | "country", v: string | null) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    const q = next.toString();
    router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
  };
  return <Timeline items={items} category={params.get("category")} country={params.get("country")} setParam={setParam} />;
}
