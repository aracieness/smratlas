"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { FamilyGlyph, FAMILY_COLOR } from "@/components/ui/FamilyGlyph";
import { COOLANT_LABEL } from "@/lib/rows-core";
import type { ReactorFamily } from "@/types/smr";

export interface DesignCard {
  slug: string;
  name: string;
  family: ReactorFamily;
  familyLabel: string;
  familyLong: string;
  coolant: string;
  netMWe: number | null;
  thermalMWt: number | null;
  designClass?: string;
  statusText?: string;
  origin?: string;
  image?: { src: string; alt: string };
  vendors: string[];
  projects: { slug: string; name: string; color: string }[];
  keyFeatures: string[];
  summary: string;
}

type Sort = "projects" | "name" | "mwe";
const PAGE = 24;
const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");

interface State {
  family: string | null;
  q: string;
  withProjects: boolean;
  sort: Sort;
}

function Grid({ designs, state, set }: { designs: DesignCard[]; state: State; set?: (patch: Partial<State>) => void }) {
  const [limit, setLimit] = useState(PAGE);
  const families = useMemo(() => {
    const m = new Map<ReactorFamily, { label: string; n: number }>();
    for (const d of designs) m.set(d.family, { label: d.familyLabel, n: (m.get(d.family)?.n ?? 0) + 1 });
    return [...m.entries()].sort((a, b) => b[1].n - a[1].n);
  }, [designs]);

  const shown = useMemo(() => {
    const q = norm(state.q.trim());
    const list = designs.filter(
      (d) =>
        (!state.family || d.family === state.family) &&
        (!state.withProjects || d.projects.length > 0) &&
        (!q || norm([d.name, d.familyLong, d.vendors.join(" "), d.origin ?? "", d.coolant].join(" ")).includes(q)),
    );
    return list.sort((a, b) =>
      state.sort === "name"
        ? a.name.localeCompare(b.name)
        : state.sort === "mwe"
          ? (b.netMWe ?? -1) - (a.netMWe ?? -1)
          : b.projects.length - a.projects.length || Number(Boolean(b.image)) - Number(Boolean(a.image)) || a.name.localeCompare(b.name),
    );
  }, [designs, state]);

  return (
    <>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search designs</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            type="search"
            value={state.q}
            onChange={(e) => {
              set?.({ q: e.target.value });
              setLimit(PAGE);
            }}
            placeholder="Search by design, vendor, coolant or country…"
            className="w-full rounded-xl border border-border bg-surface py-2.5 pr-3 pl-9 text-sm outline-none focus:border-brand-teal"
          />
        </label>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 font-semibold">
            <input type="checkbox" className="size-3.5 accent-[var(--brand-teal)]" checked={state.withProjects} onChange={(e) => set?.({ withProjects: e.target.checked })} />
            With projects
          </label>
          <label className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 font-semibold">
            Sort
            <select value={state.sort} onChange={(e) => set?.({ sort: e.target.value as Sort })} className="bg-transparent font-semibold outline-none">
              <option value="projects">Most projects</option>
              <option value="mwe">Output (MWe)</option>
              <option value="name">Name</option>
            </select>
          </label>
        </div>
      </div>

      <div role="tablist" aria-label="Filter by reactor family" className="mt-3 flex flex-wrap gap-1.5">
        {[[null, { label: "All", n: designs.length }] as const, ...families].map(([id, { label, n }]) => {
          const on = state.family === id;
          return (
            <button
              key={id ?? "all"}
              role="tab"
              aria-selected={on}
              type="button"
              onClick={() => {
                set?.({ family: id });
                setLimit(PAGE);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${on ? "border-transparent bg-primary text-primary-fg" : "border-border bg-surface text-muted hover:border-brand-teal hover:text-foreground"}`}
            >
              {id && <span className="size-2 rounded-full" style={{ backgroundColor: FAMILY_COLOR[id as ReactorFamily] }} aria-hidden />}
              {label}
              <span className="tabular-nums opacity-70">{n}</span>
            </button>
          );
        })}
      </div>

      <p className="mt-4 text-sm text-muted" aria-live="polite">
        <span className="font-semibold text-foreground tabular-nums">{shown.length}</span> designs
        {state.q && (
          <button type="button" onClick={() => set?.({ q: "" })} className="ml-2 inline-flex items-center gap-1 rounded-full bg-surface-2 px-2 py-0.5 text-xs font-medium">
            “{state.q}” <X className="size-3" aria-hidden />
          </button>
        )}
      </p>

      <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.slice(0, set ? limit : undefined).map((d) => (
          <li key={d.slug} id={d.slug} className="scroll-mt-28">
            <article className="card flex h-full flex-col overflow-hidden">
              {d.image && (
                <Link href={`/designs/${d.slug}`} className="block aspect-[16/9] overflow-hidden bg-surface-2" tabIndex={-1} aria-hidden>
                  {/* eslint-disable-next-line @next/next/no-img-element -- local, pre-sized licensed photo */}
                  <img src={d.image.src} alt="" loading="lazy" decoding="async" className="size-full object-cover transition-transform duration-500 hover:scale-[1.03]" />
                </Link>
              )}
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start gap-4">
                  {!d.image && <FamilyGlyph family={d.family} size={44} />}
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg leading-snug font-semibold">
                      <Link href={`/designs/${d.slug}`} className="hover:text-link">{d.name}</Link>
                    </h3>
                    <p className="text-xs text-muted">
                      {d.image && <span className="mr-1.5 inline-block size-2 rounded-full align-middle" style={{ backgroundColor: FAMILY_COLOR[d.family] }} aria-hidden />}
                      {d.familyLong}
                      {d.designClass === "microreactor" ? " · Microreactor" : ""}
                    </p>
                    {d.vendors.length > 0 && <p className="mt-1 line-clamp-1 text-xs text-muted">{d.vendors.join(", ")}</p>}
                  </div>
                </div>
                <dl className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-surface-2 p-3 text-xs">
                  <div><dt className="text-muted">Output</dt><dd className="font-semibold tabular-nums">{d.netMWe != null ? `${d.netMWe} MWe` : "—"}</dd></div>
                  <div><dt className="text-muted">Thermal</dt><dd className="font-semibold tabular-nums">{d.thermalMWt != null ? `${d.thermalMWt} MWt` : "—"}</dd></div>
                  <div><dt className="text-muted">Coolant</dt><dd className="font-semibold">{COOLANT_LABEL[d.coolant] ?? d.coolant}</dd></div>
                </dl>
                <p className="mt-3 line-clamp-4 text-sm text-foreground/85">{d.summary}</p>
                {d.keyFeatures.length > 0 && (
                  <ul className="mt-3 space-y-1 text-xs text-muted">
                    {d.keyFeatures.slice(0, 3).map((f) => (
                      <li key={f} className="flex gap-2"><span className="mt-1.5 size-1 shrink-0 rounded-full bg-brand-teal" aria-hidden />{f}</li>
                    ))}
                  </ul>
                )}
                <div className="mt-auto pt-4">
                  {d.projects.length > 0 ? (
                    <ul className="flex flex-wrap gap-1.5 border-t border-border pt-3">
                      {d.projects.slice(0, 4).map((p) => (
                        <li key={p.slug}>
                          <Link href={`/projects/${p.slug}`} className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-1 text-xs font-medium hover:text-link">
                            <span className="size-2 rounded-full" style={{ backgroundColor: p.color }} aria-hidden />
                            {p.name}
                          </Link>
                        </li>
                      ))}
                      {d.projects.length > 4 && (
                        <li><Link href={`/designs/${d.slug}#projects`} className="inline-flex rounded-full px-2 py-1 text-xs font-medium text-muted hover:text-link">+{d.projects.length - 4} more</Link></li>
                      )}
                    </ul>
                  ) : (
                    <p className="border-t border-border pt-3 text-xs text-muted">{d.statusText ? `Status: ${d.statusText}` : "No tracked projects yet."}</p>
                  )}
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
      {set && shown.length > limit && (
        <div className="mt-6 text-center">
          <button type="button" onClick={() => setLimit((n) => n + PAGE * 2)} className="btn btn-secondary">
            Show more ({shown.length - limit} remaining)
          </button>
        </div>
      )}
    </>
  );
}

const DEFAULT: State = { family: null, q: "", withProjects: false, sort: "projects" };

/** Static fallback (all designs, crawlable). */
export function DesignGridStatic({ designs }: { designs: DesignCard[] }) {
  return <Grid designs={designs} state={DEFAULT} />;
}

/** Reads ?family= and ?q= from the URL; must be inside <Suspense>. */
export function DesignGrid({ designs }: { designs: DesignCard[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [local, setLocal] = useState<Omit<State, "family">>({ q: params.get("q") ?? "", withProjects: false, sort: "projects" });
  const state: State = { ...local, family: params.get("family") };
  return (
    <Grid
      designs={designs}
      state={state}
      set={({ family, ...rest }) => {
        if (family !== undefined) router.replace(family ? `${pathname}?family=${family}` : pathname, { scroll: false });
        if (Object.keys(rest).length) setLocal((s) => ({ ...s, ...rest }));
      }}
    />
  );
}
