import { FAMILIES, STAGES } from "@/data";
import { getCompany, getCountryByCode, getDesign, getProjects } from "@/lib/data";
import type { ProjectRow } from "@/lib/rows-core";
import type { Project } from "@/types/smr";

const names = (p: Project, roles: string[]) =>
  [...new Set(p.companies.filter((c) => roles.includes(c.role)).map((c) => getCompany(c.companySlug)?.name ?? c.companySlug))];

export function toRow(p: Project): ProjectRow {
  const d = p.designSlug ? getDesign(p.designSlug) : undefined;
  const c = getCountryByCode(p.countryCode);
  const st = STAGES[p.stage];
  if (p.designSlug && !d) throw new Error(`Project ${p.slug} references unknown design ${p.designSlug}`);
  return {
    slug: p.slug,
    name: p.name,
    shortName: p.shortName,
    stage: p.stage,
    stageLabel: st.label,
    stageColor: st.color,
    kpiGroup: st.kpiGroup,
    stageDetail: p.stageDetail,
    countryCode: p.countryCode,
    countryName: c?.name ?? p.countryCode,
    countrySlug: c?.slug ?? p.countryCode.toLowerCase(),
    region: p.region,
    site: p.site,
    lat: p.location?.lat ?? null,
    lng: p.location?.lng ?? null,
    designSlug: d?.slug ?? null,
    designName: d?.name ?? "Not recorded",
    family: d?.family ?? "none",
    familyLabel: d ? FAMILIES[d.family].label : "Not recorded",
    coolant: d?.coolant ?? "unknown",
    fuel: d?.fuel ?? "",
    spectrum: d?.spectrum ?? "unknown",
    units: p.units,
    capacityMWe: p.capacityMWe,
    capacityBasis: p.capacityBasis,
    capacityScope: p.capacityScope ?? "unknown",
    moduleMWe: d?.moduleMWe ?? null,
    moduleMWt: d?.moduleMWt ?? null,
    designClass: p.designClass,
    confidence: p.provenance.confidence,
    constructionStart: p.constructionStart,
    commercialOperation: p.commercialOperation,
    owners: names(p, ["owner", "utility", "operator"]),
    vendors: names(p, ["vendor"]),
    companySlugs: [...new Set(p.companies.map((x) => x.companySlug))],
    applications: p.applications,
    lastVerified: p.provenance.lastVerified,
  };
}

export const getProjectRows = (): ProjectRow[] => getProjects().map(toRow);

/** Filter facets with counts, built server-side for the explorer and map. */
export function getFacets(rows: ProjectRow[]) {
  const count = <K extends string>(key: (r: ProjectRow) => K, label: (r: ProjectRow) => string) => {
    const m = new Map<K, { id: K; label: string; count: number }>();
    for (const r of rows) {
      const id = key(r);
      const e = m.get(id) ?? { id, label: label(r), count: 0 };
      e.count++;
      m.set(id, e);
    }
    return [...m.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  };
  const companyMap = new Map<string, { id: string; label: string; count: number }>();
  for (const r of rows)
    for (const slug of r.companySlugs) {
      const e = companyMap.get(slug) ?? { id: slug, label: getCompany(slug)?.shortName ?? getCompany(slug)?.name ?? slug, count: 0 };
      e.count++;
      companyMap.set(slug, e);
    }
  return {
    country: count((r) => r.countryCode, (r) => r.countryName),
    family: count((r) => r.family, (r) => r.familyLabel),
    coolant: count((r) => r.coolant, (r) => r.coolant),
    company: [...companyMap.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)),
  };
}
export type Facets = ReturnType<typeof getFacets>;
