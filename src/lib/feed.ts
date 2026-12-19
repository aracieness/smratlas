/**
 * Unified "updates" feed: curated Atlas updates + dataset developments, policy
 * lifecycle events and agreement announcements (as SMRMap's own updates feed does).
 * Server-only (reads the data layer).
 */
import { getCountryByCode, getDevelopments, getPolicies, getProgrammes, getProject, getUpdates } from "@/lib/data";
import { DATASET_LAST_UPDATED, SMRMAP_META } from "@/data";
import { eventTypeLabel, humanize, programmeTypeLabel } from "@/lib/labels";
import type { DatePrecision, UpdateCategory } from "@/types/smr";
import type { UpdateItem } from "@/components/updates/UpdatesTimeline";

const EVENT_CATEGORY: Record<string, UpdateCategory> = {
  regulatory_step: "regulatory",
  construction_start: "construction",
  first_concrete: "construction",
  groundbreaking: "construction",
  first_criticality: "milestone",
  fuel_load: "milestone",
  grid_connection: "milestone",
  electricity_generation: "milestone",
  commercial_operation: "milestone",
  contract: "agreement",
  fid: "financing",
  cancellation: "cancellation",
  announcement: "announcement",
  schedule_change: "development",
  other: "development",
};

const country = (code: string) => {
  const c = getCountryByCode(code);
  return c ? [{ code, name: c.name, slug: c.slug }] : [];
};
const cleanPrecision = (p: string): DatePrecision => (["day", "month", "quarter", "year", "decade"].includes(p) ? (p as DatePrecision) : "day");

/** Earliest calendar day a (possibly coarse) date can mean: "2026-Q3" → 2026-07-01, "2030s" → 2030-01-01. */
const startOf = (d: string) => {
  const q = /^(\d{4})-Q([1-4])$/.exec(d);
  if (q) return `${q[1]}-${String((+q[2] - 1) * 3 + 1).padStart(2, "0")}-01`;
  const dec = /^(\d{4})s$/.exec(d);
  return dec ? `${dec[1]}-01-01` : d;
};
/** Dated after the dataset build: an upcoming event, not news. */
const isFuture = (d: string) => startOf(d) > [SMRMAP_META.buildDate, DATASET_LAST_UPDATED].sort().at(-1)!;

/** All feed items, newest first. Planned/target dates are excluded (they are not news). */
export function getFeedItems(): UpdateItem[] {
  const curated: UpdateItem[] = getUpdates().map((u) => ({
    slug: u.slug,
    date: u.date,
    precision: u.precision,
    title: u.title,
    summary: u.summary,
    category: u.category,
    sourceUrl: u.source.url,
    sourcePublisher: u.source.publisher,
    countries: u.countryCodes.flatMap(country),
    projects: u.projectSlugs.flatMap((s) => {
      const p = getProject(s);
      return p ? [{ slug: s, name: p.shortName }] : [];
    }),
  }));

  const devs: UpdateItem[] = getDevelopments()
    .filter((d) => d.date.basis !== "target" && d.date.basis !== "planned")
    .map((d) => {
      const p = getProject(d.projectSlug);
      const src = d.provenance.sources[0];
      return {
        slug: `dev-${d.slug}`,
        date: d.date.date,
        precision: cleanPrecision(d.date.precision),
        title: d.name,
        summary: d.summary,
        category: EVENT_CATEGORY[d.eventType] ?? "development",
        sourceUrl: src?.url,
        sourcePublisher: src?.publisher ?? eventTypeLabel(d.eventType),
        countries: p ? country(p.countryCode) : [],
        projects: p ? [{ slug: p.slug, name: p.shortName }] : [],
      };
    });

  const pols: UpdateItem[] = getPolicies().flatMap((p) => {
    const last = [...p.lifecycle].filter((l) => l.date && l.date.basis !== "target").sort((a, b) => (b.date!.date > a.date!.date ? 1 : -1))[0];
    if (!last?.date) return [];
    return [
      {
        slug: `pol-${p.slug}`,
        date: last.date.date,
        precision: cleanPrecision(last.date.precision),
        title: `${p.name}: ${humanize(last.event).toLowerCase()}`,
        summary: p.summary,
        category: "policy" as const,
        href: `/policy/${p.slug}`,
        sourceUrl: p.provenance.sources[0]?.url,
        sourcePublisher: p.provenance.sources[0]?.publisher,
        countries: country(p.jurisdiction.slice(0, 2)),
        projects: [],
      },
    ];
  });

  const progs: UpdateItem[] = getProgrammes().flatMap((g) =>
    g.announced && g.announced.basis !== "target"
      ? [
          {
            slug: `prg-${g.slug}`,
            date: g.announced.date,
            precision: cleanPrecision(g.announced.precision),
            title: g.name,
            summary: `${programmeTypeLabel(g.programmeType)}. ${g.summary}`,
            category: "agreement" as const,
            href: `/agreements/${g.slug}`,
            sourceUrl: g.provenance.sources[0]?.url,
            sourcePublisher: g.provenance.sources[0]?.publisher,
            countries: g.countryCodes.flatMap(country),
            projects: g.projectSlugs.flatMap((s) => {
              const p = getProject(s);
              return p ? [{ slug: s, name: p.shortName }] : [];
            }),
          },
        ]
      : [],
  );

  // Curated updates first so they win de-duplication by (date, title).
  const seen = new Set<string>();
  return [...curated, ...devs, ...pols, ...progs]
    .filter((u) => !isFuture(u.date))
    .filter((u) => {
      const k = `${u.date}|${u.title.toLowerCase()}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .sort((a, b) => startOf(b.date).localeCompare(startOf(a.date)));
}
