/**
 * Merge curated Atlas records with imported SMRMap records.
 *
 * Policy (documented in /downloads#methodology):
 *  - A curated record linked to an SMRMap id is ONE record (no duplicates).
 *  - Sourced facts from SMRMap win: stage, capacity, units, dates, location,
 *    participants, review date. SMRMap was reviewed in Oct–Dec 2026; the Atlas
 *    seed dates from Nov 2025.
 *  - Atlas keeps: slug (stable URLs), short name, featured flag, vessel geometry,
 *    key features, applications, deployment, moderator, enrichment, ARIS/PRIS
 *    links, and fills any field SMRMap leaves unknown.
 *  - Sources from both are kept (deduplicated by URL).
 */
import type { Company, Design, Milestone, Project, Provenance, SourceRef } from "@/types/smr";

const byUrl = (sources: SourceRef[]) => [...new Map(sources.map((s) => [s.url.replace(/\/$/, ""), s])).values()];

function mergeProv(s: Provenance, c: Provenance): Provenance {
  return {
    ...s,
    sources: byUrl([...s.sources, ...c.sources]),
    lastVerified: s.lastVerified > c.lastVerified ? s.lastVerified : c.lastVerified,
    notes: s.notes ?? c.notes,
    origin: "atlas+smrmap",
  };
}

export function mergeProject(c: Project, s: Project): Project {
  // Curated milestones are kept only when they are achieved events SMRMap does not
  // already record for that date; curated targets are superseded by SMRMap data.
  const keptMilestones: Milestone[] = c.timeline.filter((m) => !m.planned);
  return {
    ...s,
    slug: c.slug,
    shortName: c.shortName,
    featured: c.featured,
    applications: s.applications.length ? s.applications : c.applications,
    region: s.region || c.region,
    site: s.site === "Undisclosed site" ? c.site : s.site,
    location: s.location ?? c.location,
    designSlug: s.designSlug ?? c.designSlug,
    companies: [...s.companies, ...c.companies.filter((x) => !s.companies.some((y) => y.companySlug === x.companySlug))],
    constructionStart: s.constructionStart ?? c.constructionStart,
    commercialOperation: s.commercialOperation ?? c.commercialOperation,
    licensing: c.licensing,
    prisUrl: c.prisUrl,
    timeline: keptMilestones,
    provenance: mergeProv(s.provenance, c.provenance),
  };
}

export function mergeDesign(c: Design, s: Design): Design {
  return {
    ...s,
    slug: c.slug,
    aliases: [...new Set([...(c.aliases ?? []), ...(s.aliases ?? [])])],
    family: s.family === "Other" && c.family !== "Other" ? c.family : s.family,
    coolant: s.coolant === "unknown" || s.coolant === "other" ? c.coolant : s.coolant,
    spectrum: s.spectrum === "unknown" ? c.spectrum : s.spectrum,
    moderator: c.moderator,
    fuel: s.fuel ?? c.fuel,
    enrichmentPct: c.enrichmentPct,
    moduleMWe: s.moduleMWe ?? c.moduleMWe,
    moduleMWeBasis: s.moduleMWe != null ? s.moduleMWeBasis : "net",
    moduleMWt: s.moduleMWt ?? c.moduleMWt,
    typicalUnitsPerPlant: c.typicalUnitsPerPlant,
    deployment: c.deployment,
    applications: c.applications,
    vendorSlugs: s.vendorSlugs.length ? s.vendorSlugs : c.vendorSlugs,
    originCountry: s.originCountry ?? c.originCountry,
    vessel: c.vessel,
    keyFeatures: c.keyFeatures,
    arisUrl: c.arisUrl,
    provenance: mergeProv(s.provenance, c.provenance),
  };
}

export function mergeCompany(c: Company, s: Company): Company {
  return {
    ...s,
    slug: c.slug,
    shortName: c.shortName,
    roles: [...new Set([...s.roles, ...c.roles])],
    ownership: s.ownership === "unknown" ? c.ownership : s.ownership,
    tickers: s.tickers ?? c.tickers,
    founded: c.founded,
    website: s.website ?? c.website,
    provenance: mergeProv(s.provenance, c.provenance),
  };
}

/** Merge a curated list into an imported list using the slug links (curated → SMRMap id). */
export function mergeAll<T extends { slug: string; provenance: Provenance }>(
  curated: T[],
  imported: T[],
  links: Record<string, string>,
  merge: (c: T, s: T) => T,
): T[] {
  const bySmrmapId = new Map(imported.map((r) => [r.provenance.smrmapId, r]));
  const consumed = new Set<string>();
  const merged = curated.map((c) => {
    const id = links[c.slug];
    const s = id ? bySmrmapId.get(id) : undefined;
    if (!s) return { ...c, provenance: { ...c.provenance, origin: "atlas" as const } };
    consumed.add(id);
    return merge(c, s);
  });
  return [...merged, ...imported.filter((r) => !consumed.has(r.provenance.smrmapId!))];
}
