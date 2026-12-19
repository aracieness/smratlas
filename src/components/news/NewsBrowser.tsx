"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ExternalLink, Newspaper, Sparkles, X } from "lucide-react";

export interface NewsCard {
  id: string;
  title: string;
  url: string;
  publisher: string;
  publishedAt: string;
  section?: string;
  image?: { url: string; credit?: string };
  summary: string;
  summaryMethod: "llm" | "template";
  topics: string[];
  countries: { code: string; name: string; slug?: string }[];
  designs: { slug: string; name: string }[];
  companies: { slug: string; name: string }[];
  projects: { slug: string; name: string }[];
}

const DAY = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const MONTH = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const PAGE = 18;

type FacetKey = "topic" | "country" | "design";

function Card({ n, lead = false }: { n: NewsCard; lead?: boolean }) {
  return (
    <article className={`card group flex h-full flex-col overflow-hidden ${lead ? "md:flex-row" : ""}`}>
      {n.image && (
        <figure className={`relative shrink-0 overflow-hidden bg-surface-2 ${lead ? "aspect-[16/9] md:aspect-auto md:w-1/2" : "aspect-[16/9]"}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- publisher-hosted image, linked from the RSS feed with its credit */}
          <img src={n.image.url} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
          {n.image.credit && (
            <figcaption className="absolute right-0 bottom-0 max-w-full truncate rounded-tl-md bg-black/60 px-2 py-0.5 text-[10px] text-white">Image: {n.image.credit}</figcaption>
          )}
        </figure>
      )}
      <div className={`flex flex-1 flex-col p-5 ${lead ? "md:p-7" : ""}`}>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
          <time dateTime={n.publishedAt} className="font-medium text-foreground">{DAY.format(new Date(n.publishedAt))}</time>
          <span>·</span>
          <span>{n.publisher}</span>
          {n.section && <span className="rounded-full bg-surface-2 px-2 py-0.5">{n.section}</span>}
        </p>
        <h3 className={`mt-2 font-semibold leading-snug ${lead ? "text-2xl" : "text-base"}`}>
          <a href={n.url} target="_blank" rel="noopener" className="hover:text-link">{n.title}</a>
        </h3>
        <p className={`mt-2 text-foreground/85 ${lead ? "text-base" : "text-sm"}`}>{n.summary}</p>
        <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-muted">
          <Sparkles className="size-3" aria-hidden />
          {n.summaryMethod === "llm" ? "Summary written by SMR Atlas (AI-assisted)" : "Auto-generated SMR Atlas digest"}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4 text-xs">
          {n.designs.map((d) => (
            <Link key={d.slug} href={`/designs/${d.slug}`} className="rounded-full bg-[color-mix(in_srgb,var(--brand-indigo)_12%,transparent)] px-2 py-0.5 font-medium hover:text-link">{d.name}</Link>
          ))}
          {n.projects.slice(0, 2).map((p) => (
            <Link key={p.slug} href={`/projects/${p.slug}`} className="rounded-full bg-[color-mix(in_srgb,var(--brand-teal)_14%,transparent)] px-2 py-0.5 font-medium hover:text-link">{p.name}</Link>
          ))}
          {n.companies.slice(0, 3).map((c) => (
            <Link key={c.slug} href={`/companies/${c.slug}`} className="rounded-full bg-surface-2 px-2 py-0.5 hover:text-link">{c.name}</Link>
          ))}
          {n.countries.map((c) =>
            c.slug ? (
              <Link key={c.code} href={`/countries/${c.slug}`} className="rounded border border-border px-1 font-mono text-[10px] hover:text-link" title={c.name}>{c.code}</Link>
            ) : null,
          )}
          <a href={n.url} target="_blank" rel="noopener" className="ml-auto inline-flex items-center gap-1 font-medium text-link">
            Read at {n.publisher} <ExternalLink className="size-3" aria-hidden />
          </a>
        </div>
      </div>
    </article>
  );
}

export function NewsBrowser({ items }: { items: NewsCard[] }) {
  const [sel, setSel] = useState<Partial<Record<FacetKey, string>>>({});
  const [limit, setLimit] = useState(PAGE);

  const facets = useMemo(() => {
    const tally = (get: (n: NewsCard) => { id: string; label: string }[]) => {
      const m = new Map<string, { label: string; n: number }>();
      for (const n of items) for (const x of get(n)) m.set(x.id, { label: x.label, n: (m.get(x.id)?.n ?? 0) + 1 });
      return [...m.entries()].sort((a, b) => b[1].n - a[1].n);
    };
    return {
      topic: tally((n) => n.topics.map((t) => ({ id: t, label: t[0].toUpperCase() + t.slice(1) }))),
      country: tally((n) => n.countries.map((c) => ({ id: c.code, label: c.name }))),
      design: tally((n) => n.designs.map((d) => ({ id: d.slug, label: d.name }))),
    };
  }, [items]);

  const shown = items.filter(
    (n) =>
      (!sel.topic || n.topics.includes(sel.topic)) &&
      (!sel.country || n.countries.some((c) => c.code === sel.country)) &&
      (!sel.design || n.designs.some((d) => d.slug === sel.design)),
  );
  const filtered = Object.values(sel).some(Boolean);
  const [lead, ...rest] = shown.slice(0, limit);

  // Month buckets for the archive section.
  const groups = new Map<string, NewsCard[]>();
  for (const n of rest) {
    const k = MONTH.format(new Date(n.publishedAt));
    groups.set(k, [...(groups.get(k) ?? []), n]);
  }

  const chip = (k: FacetKey, id: string, label: string, n: number) => {
    const on = sel[k] === id;
    return (
      <button
        key={id}
        type="button"
        aria-pressed={on}
        onClick={() => {
          setSel((s) => ({ ...s, [k]: on ? undefined : id }));
          setLimit(PAGE);
        }}
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${on ? "border-transparent bg-primary text-primary-fg" : "border-border bg-surface hover:border-brand-teal"}`}
      >
        {label} <span className="tabular-nums opacity-60">{n}</span>
      </button>
    );
  };

  if (!items.length)
    return (
      <p className="card flex items-center gap-3 p-8 text-muted">
        <Newspaper className="size-5" aria-hidden /> No SMR articles in the archive yet. The feed is checked automatically.
      </p>
    );

  return (
    <div>
      <div className="mb-6 space-y-2">
        {(["topic", "country", "design"] as FacetKey[]).map((k) =>
          facets[k].length ? (
            <div key={k} className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 w-full text-[11px] font-semibold tracking-wider text-muted uppercase sm:w-20">{k}</span>
              {facets[k].slice(0, 12).map(([id, { label, n }]) => chip(k, id, label, n))}
            </div>
          ) : null,
        )}
        {filtered && (
          <button type="button" onClick={() => setSel({})} className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1 text-xs font-medium">
            Clear filters <X className="size-3" aria-hidden />
          </button>
        )}
      </div>

      <p className="mb-4 text-sm text-muted" aria-live="polite">
        <span className="font-semibold text-foreground tabular-nums">{shown.length}</span> of {items.length} articles
      </p>

      {lead && (
        <div className="mb-10">
          <Card n={lead} lead />
        </div>
      )}
      <div className="space-y-10">
        {[...groups].map(([month, ns]) => (
          <section key={month} aria-label={month}>
            <h2 className="mb-4 text-sm font-semibold tracking-wide text-muted uppercase">{month}</h2>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {ns.map((n) => (
                <li key={n.id}>
                  <Card n={n} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {shown.length > limit && (
        <div className="mt-8 text-center">
          <button type="button" onClick={() => setLimit((l) => l + PAGE)} className="btn btn-secondary">
            Load older articles ({shown.length - limit})
          </button>
        </div>
      )}
    </div>
  );
}
