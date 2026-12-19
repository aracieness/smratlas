/**
 * Data access layer. Pages and components call these functions instead of
 * touching arrays directly, so swapping to Supabase later only changes this file.
 */
import { companies, countries, designs, developments, policies, programmes, projects, regulatoryActions, STAGES, updates } from "@/data";
import type { Company, Country, Design, Policy, Project, ProjectStage, StageMeta, Update } from "@/types/smr";

const bySlug = <T extends { slug: string }>(items: T[]) => new Map(items.map((i) => [i.slug, i]));

const projectMap = bySlug(projects);
const designMap = bySlug(designs);
const companyMap = bySlug(companies);
const countryBySlug = bySlug(countries);
const countryByCode = new Map(countries.map((c) => [c.code, c]));

/* ---------- lookups ---------- */

export const getProjects = (): Project[] => projects;
export const getDesigns = (): Design[] => designs;
export const getCompanies = (): Company[] => companies;
export const getCountries = (): Country[] => countries;
/** Newest first. */
export const getUpdates = (limit?: number): Update[] =>
  [...updates].sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit);

export const getProject = (slug: string) => projectMap.get(slug);
export const getDesign = (slug: string) => designMap.get(slug);
export const getCompany = (slug: string) => companyMap.get(slug);
export const getCountry = (slug: string) => countryBySlug.get(slug);
export const getCountryByCode = (code: string) => countryByCode.get(code);
export const getStage = (stage: ProjectStage): StageMeta => STAGES[stage];

/* ---------- relations ---------- */

export const getProjectsByDesign = (designSlug: string) => projects.filter((p) => p.designSlug === designSlug);
export const getProjectsByCountry = (code: string) => projects.filter((p) => p.countryCode === code);
export const getProjectsByCompany = (companySlug: string) =>
  projects.filter((p) => p.companies.some((c) => c.companySlug === companySlug));
export const getDesignsByCompany = (companySlug: string) => designs.filter((d) => d.vendorSlugs.includes(companySlug));

export const getUpdatesFor = (ref: { project?: string; company?: string; design?: string; country?: string }) =>
  getUpdates().filter(
    (u) =>
      (ref.project && u.projectSlugs.includes(ref.project)) ||
      (ref.company && u.companySlugs.includes(ref.company)) ||
      (ref.design && u.designSlugs.includes(ref.design)) ||
      (ref.country && u.countryCodes.includes(ref.country)),
  );

/** Project joined with its design, country and company records — what detail pages render. */
export function getProjectDetail(slug: string) {
  const project = getProject(slug);
  if (!project) return undefined;
  return {
    project,
    design: project.designSlug ? getDesign(project.designSlug) : undefined,
    country: getCountryByCode(project.countryCode),
    companies: project.companies
      .map((link) => ({ ...link, company: getCompany(link.companySlug) }))
      .filter((c): c is typeof c & { company: Company } => Boolean(c.company)),
    updates: getUpdatesFor({ project: slug }),
  };
}

/* ---------- aggregates (hero counters, KPI bar) ---------- */

/**
 * Capacity that may be summed across projects: plant- or unit-scope figures, and
 * module figures for single-module projects. Per-module figures of multi-module
 * plants are NOT multiplied (the sources do not state a plant total), so totals
 * are "recorded capacity", a lower bound.
 */
export function plantMWe(p: Project): number | null {
  if (p.capacityMWe == null) return null;
  if (p.capacityScope === "module") return p.units === 1 ? p.capacityMWe : null;
  if (p.capacityScope === "unknown") return null;
  return p.capacityMWe;
}

export function getStats() {
  const byStage = Object.fromEntries(Object.keys(STAGES).map((s) => [s, 0])) as Record<ProjectStage, number>;
  for (const p of projects) byStage[p.stage]++;

  const byKpiGroup: Record<StageMeta["kpiGroup"], number> = {
    operating: 0, commissioning: 0, construction: 0, licensing: 0, siting: 0, announced: 0, inactive: 0,
  };
  for (const p of projects) byKpiGroup[STAGES[p.stage].kpiGroup]++;

  const activeMWe = projects
    .filter((p) => STAGES[p.stage].kpiGroup !== "inactive")
    .reduce((sum, p) => sum + (plantMWe(p) ?? 0), 0);

  return {
    projects: projects.length,
    countries: new Set(projects.map((p) => p.countryCode)).size,
    designs: designs.length,
    companies: companies.length,
    activeMWe: Math.round(activeMWe),
    byStage,
    byKpiGroup,
  };
}

/* ---------- country / company aggregates ---------- */

export const getCompaniesByCountry = (code: string) => companies.filter((c) => c.countryCode === code);
export const getDesignsByCountry = (code: string) => designs.filter((d) => d.originCountry === code);

/** Per-country rollup used by /countries and the country choropleth. */
export function getCountrySummaries() {
  return countries
    .map((country) => {
      const ps = getProjectsByCountry(country.code);
      const byGroup: Partial<Record<StageMeta["kpiGroup"], number>> = {};
      for (const p of ps) byGroup[STAGES[p.stage].kpiGroup] = (byGroup[STAGES[p.stage].kpiGroup] ?? 0) + 1;
      return {
        country,
        projects: ps,
        byGroup,
        totalMWe: Math.round(ps.reduce((n, p) => n + (plantMWe(p) ?? 0), 0)),
        activeMWe: Math.round(ps.filter((p) => STAGES[p.stage].kpiGroup !== "inactive").reduce((n, p) => n + (plantMWe(p) ?? 0), 0)),
        companies: getCompaniesByCountry(country.code),
        designs: getDesignsByCountry(country.code),
      };
    })
    .sort((a, b) => b.projects.length - a.projects.length || b.activeMWe - a.activeMWe);
}

/* ---------- imported entities: licensing, agreements, policies, developments ---------- */

const byDateDesc = <T,>(get: (x: T) => string | undefined) => (a: T, b: T) => (get(b) ?? "").localeCompare(get(a) ?? "");

export const getRegulatoryActions = () => [...regulatoryActions].sort(byDateDesc((r) => r.decision?.date ?? r.submitted?.date));
export const getRegulatoryActionsFor = (ref: { project?: string; design?: string; country?: string }) =>
  getRegulatoryActions().filter(
    (r) =>
      (ref.project && r.projectSlug === ref.project) ||
      (ref.design && r.designSlug === ref.design) ||
      (ref.country && r.countryCode === ref.country),
  );

export const getProgrammes = () => [...programmes].sort(byDateDesc((g) => g.announced?.date));
export const getProgramme = (slug: string) => programmes.find((g) => g.slug === slug);
export const getProgrammesFor = (ref: { project?: string; design?: string; company?: string; country?: string }) =>
  getProgrammes().filter(
    (g) =>
      (ref.project && g.projectSlugs.includes(ref.project)) ||
      (ref.design && g.designSlugs.includes(ref.design)) ||
      (ref.company && g.participants.some((x) => x.companySlug === ref.company)) ||
      (ref.country && g.countryCodes.includes(ref.country)),
  );

const policyDate = (p: Policy) => p.effectiveDate?.date ?? p.lifecycle.at(-1)?.date?.date;
export const getPolicies = () => [...policies].sort(byDateDesc(policyDate));
export const getPolicy = (slug: string) => policies.find((p) => p.slug === slug);
/** Policies of a country, including its sub-national jurisdictions ("US-TX"). */
export const getPoliciesFor = (code: string) => getPolicies().filter((p) => p.jurisdiction === code || p.jurisdiction.startsWith(`${code}-`));
export { policyDate };

export const getDevelopments = () => [...developments].sort(byDateDesc((d) => d.date.date));
export const getDevelopmentsFor = (projectSlugs: string[]) => getDevelopments().filter((d) => projectSlugs.includes(d.projectSlug));
