/**
 * Barrel: the only import path app code should use for raw data.
 *
 * Records = curated Atlas seed (./projects, ./designs, …) merged with the
 * imported SMRMap dataset (CC BY 4.0, ./generated/smrmap.json). See ./merge.ts.
 * Later corrections and additions live in ./revisions.ts.
 * Server-only — client components import ./taxonomy or lib/*-core instead.
 */
import type { Country, Milestone, Project } from "@/types/smr";
import { projects as curatedProjects } from "./projects";
import { designs as curatedDesigns } from "./designs";
import { companies as curatedCompanies } from "./companies";
import { countries as curatedCountries } from "./countries";
import { COMPANY_LINKS, DESIGN_LINKS, PROJECT_LINKS } from "./smrmap-links";
import { mergeAll, mergeCompany, mergeDesign, mergeProject } from "./merge";
import { countryName, countrySlug, REGION } from "./regions";
import { newCompanies, reviseDesigns, reviseDevelopments, reviseProgrammes, reviseProjects, revisionSources, REVIEW_DATE } from "./revisions";
import {
  developments as importedDevelopments,
  policies,
  programmes as importedProgrammes,
  regulatoryActions,
  smrmapCompanies,
  smrmapDesigns,
  smrmapProjects,
  SMRMAP_META,
  SOURCE_RECORDS as importedSources,
} from "./smrmap";

export { updates } from "./updates";
export { STAGES, STAGE_ORDER, FAMILIES, KPI_GROUPS } from "./taxonomy";
export { SRC } from "./sources";
export { policies, regulatoryActions, SMRMAP_META };

export const programmes = reviseProgrammes(importedProgrammes);
export const developments = reviseDevelopments(importedDevelopments);
export const SOURCE_RECORDS = [...importedSources, ...revisionSources];

export const designs = reviseDesigns(mergeAll(curatedDesigns, smrmapDesigns, DESIGN_LINKS, mergeDesign));
export const companies = [...mergeAll(curatedCompanies, smrmapCompanies, COMPANY_LINKS, mergeCompany), ...newCompanies];

/** Project timelines = dated SMRMap developments + curated achieved milestones not already recorded. */
function withTimeline(p: Project): Project {
  const evts: Milestone[] = developments
    .filter((d) => d.projectSlug === p.slug)
    .map((d) => ({
      date: d.date.date,
      precision: d.date.precision,
      label: d.name,
      planned: d.date.basis != null && d.date.basis !== "actual",
      type: d.eventType,
      detail: d.summary,
      sources: d.provenance.sources,
      source: d.provenance.sources[0],
    }));
  const extra = p.timeline.filter((m) => !evts.some((e) => e.date.slice(0, 7) === m.date.slice(0, 7)));
  return { ...p, timeline: [...evts, ...extra].sort((a, b) => a.date.localeCompare(b.date)) };
}
export const projects = reviseProjects(mergeAll(curatedProjects, smrmapProjects, PROJECT_LINKS, mergeProject)).map(withTimeline);

/** Every country referenced by a project, company, agreement, policy or licensing action. */
function buildCountries(): Country[] {
  const codes = new Set<string>();
  for (const p of projects) codes.add(p.countryCode);
  for (const c of companies) if (c.countryCode) codes.add(c.countryCode);
  for (const g of programmes) g.countryCodes.forEach((c) => codes.add(c));
  for (const p of policies) codes.add(p.jurisdiction.slice(0, 2));
  for (const r of regulatoryActions) codes.add(r.countryCode);
  const curated = new Map(curatedCountries.map((c) => [c.code, c]));
  return [...codes]
    .filter((c) => /^[A-Z]{2}$/.test(c) && c !== "EU")
    .map((code) => {
      const cur = curated.get(code);
      if (cur) return cur;
      // Regulator only when licensing records name exactly one, and it is a regulator.
      const regs = [...new Set(regulatoryActions.filter((r) => r.countryCode === code).map((r) => r.regulator))];
      const regulator = regs.length === 1 && !/^government/i.test(regs[0]) ? { name: regs[0], acronym: regs[0] } : undefined;
      const name = countryName(code);
      const lastVerified = [...projects.filter((p) => p.countryCode === code).map((p) => p.provenance.lastVerified), SMRMAP_META.buildDate].sort()[0];
      return {
        code,
        slug: countrySlug(name),
        name,
        region: REGION[code] ?? "Europe",
        ...(regulator ? { regulator } : {}),
        provenance: { sources: [], lastVerified, origin: "smrmap" as const },
      } satisfies Country;
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}
export const countries = buildCountries();

/** Date of the last dataset-wide review; shown in the "Last Updated" badge. */
export const DATASET_LAST_UPDATED = [SMRMAP_META.buildDate, REVIEW_DATE].sort()[1];
