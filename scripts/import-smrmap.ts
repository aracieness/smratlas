/**
 * Import the SMRMap dataset (CC BY 4.0) into Atlas-shaped records.
 *
 *   npm run import:smrmap            # read data-sources/smrmap/smrmap-dataset.json
 *   npm run import:smrmap -- --fetch # download a fresh snapshot first
 *
 * Output: src/data/generated/smrmap.json. Sources are stored once in a
 * dictionary and referenced by id; the runtime loader (src/data/smrmap.ts)
 * hydrates them and merges curated Atlas records on top (src/data/merge.ts).
 *
 * Rules: unknown values stay null/undefined (never 0); quoted third-party text
 * is not copied (SMRMap's own summaries are CC BY 4.0 and are attributed);
 * every record keeps its source ids, review date and SMRMap id/URL.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { COMPANY_LINKS, DESIGN_LINKS, PROJECT_LINKS } from "../src/data/smrmap-links";

const ROOT = join(__dirname, "..");
const SNAP_DIR = join(ROOT, "data-sources", "smrmap");
const DATASET = join(SNAP_DIR, "smrmap-dataset.json");
const OUT = join(ROOT, "src", "data", "generated", "smrmap.json");
const BASE = "https://smrmap.com";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Raw = Record<string, any>;

async function fetchSnapshot() {
  const ua = "SMRAtlasBot/0.1 (+https://smratlas.com)";
  for (const f of ["smrmap-dataset.json", "LICENSE.txt", "field-guide.txt"]) {
    const res = await fetch(`${BASE}/data/${f}`, { headers: { "User-Agent": ua } });
    if (!res.ok) throw new Error(`fetch ${f}: HTTP ${res.status}`);
    writeFileSync(join(SNAP_DIR, f), Buffer.from(await res.arrayBuffer()));
    console.log(`fetched ${f}`);
  }
}

function dv(x: Raw | null | undefined) {
  if (!x || !x.value) return undefined;
  return { date: String(x.value), precision: x.precision ?? "day", ...(x.basis ? { basis: x.basis } : {}) };
}

/** First sentences up to ~max chars: a short lead; the full text stays in recordNotes. */
function lead(text: string, max = 280) {
  const t = (text ?? "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const sentences = t.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [t];
  let out = "";
  for (const s of sentences) {
    if ((out + s).length > max && out) break;
    out += s;
  }
  return (out || t.slice(0, max)).trim();
}

const BASIS: Record<string, string> = {
  net: "net",
  gross: "gross",
  nameplate_unspecified: "nameplate",
  thermal_only: "thermal-only",
  unknown: "unknown",
};
const COOLANT: Record<string, string> = {
  light_water: "light-water",
  molten_salt: "molten-salt",
  lead_bismuth: "lead-bismuth",
  sodium_potassium: "sodium-potassium",
};
const ROLE: Record<string, string> = {
  reactor_developer: "reactor-developer",
  project_proposer: "project-proposer",
  industrial_host: "industrial-host",
  government: "government-agency",
  developer_or_vendor: "vendor",
  construction_contractor: "contractor",
  contractor: "contractor",
  owner: "owner",
  intended_licensed_owner: "owner",
  fuel_supplier: "fuel-supplier",
};
const role = (r: string) => ROLE[r] ?? (r ?? "other").replace(/_/g, "-");

async function main() {
  if (process.argv.includes("--fetch")) await fetchSnapshot();
  const buf = readFileSync(DATASET);
  const d = JSON.parse(buf.toString("utf8")) as Raw;

  /* ---- id → final Atlas slug ---- */
  const inv = (m: Record<string, string>) => Object.fromEntries(Object.entries(m).map(([a, b]) => [b, a]));
  const linkedProject = inv(PROJECT_LINKS);
  const linkedDesign = inv(DESIGN_LINKS);
  const linkedCompany = inv(COMPANY_LINKS);

  const used = new Set<string>();
  const uniq = (s: string, id: string) => {
    let slug = s;
    if (used.has(slug)) slug = id.replace(/^[a-z]+-/, "");
    if (used.has(slug)) throw new Error(`slug collision ${slug} (${id})`);
    used.add(slug);
    return slug;
  };

  const projectSlug = new Map<string, string>();
  const designSlug = new Map<string, string>();
  const companySlug = new Map<string, string>();
  // Reserve curated slugs first so imported records cannot take them.
  for (const s of [...Object.keys(PROJECT_LINKS)]) used.add(`p:${s}`);
  for (const p of d.projects) {
    const s = linkedProject[p.stable_id] ?? p.slug;
    if (!linkedProject[p.stable_id] && used.has(`p:${s}`)) throw new Error(`project slug collision ${s}`);
    used.add(`p:${s}`);
    projectSlug.set(p.stable_id, s);
  }
  for (const s of Object.keys(DESIGN_LINKS)) used.add(`d:${s}`);
  for (const x of d.designs) {
    if (linkedDesign[x.stable_id]) {
      designSlug.set(x.stable_id, linkedDesign[x.stable_id]);
      continue;
    }
    const base = (x.slug ?? x.stable_id.replace(/^dsn-/, "")) as string;
    const short = base.replace(/^(catalogue|aris)-/, "");
    const s = used.has(`d:${short}`) ? base : short;
    if (used.has(`d:${s}`)) throw new Error(`design slug collision ${s}`);
    used.add(`d:${s}`);
    designSlug.set(x.stable_id, s);
  }
  for (const s of Object.keys(COMPANY_LINKS)) used.add(`c:${s}`);
  for (const o of d.organizations) {
    if (linkedCompany[o.stable_id]) {
      companySlug.set(o.stable_id, linkedCompany[o.stable_id]);
      continue;
    }
    let s = o.slug as string;
    if (used.has(`c:${s}`)) s = `${s}-${o.country.toLowerCase()}`;
    if (used.has(`c:${s}`)) throw new Error(`company slug collision ${s}`);
    used.add(`c:${s}`);
    companySlug.set(o.stable_id, s);
  }
  void uniq;

  const orgById = new Map<string, Raw>(d.organizations.map((o: Raw) => [o.stable_id, o]));
  const siteById = new Map<string, Raw>(d.sites.map((s: Raw) => [s.stable_id, s]));
  const knownSources = new Set<string>(d.sources.map((s: Raw) => s.stable_id));
  const src = (ids: string[] = []) => ids.filter((i) => knownSources.has(i));
  const prov = (r: Raw, url: string) => ({
    sourceIds: src(r.sources),
    lastVerified: r.last_checked,
    confidence: r.confidence,
    origin: "smrmap",
    smrmapId: r.stable_id,
    smrmapUrl: url,
  });

  /* ---- sources dictionary ---- */
  const sources = Object.fromEntries(
    d.sources.map((s: Raw) => [
      s.stable_id,
      {
        id: s.stable_id,
        title: s.name,
        url: s.url,
        publisher: s.publisher,
        sourceClass: s.source_class,
        accessed: s.accessed,
        ...(s.source_date?.value ? { date: { date: s.source_date.value, precision: s.source_date.precision ?? "day" } } : {}),
      },
    ]),
  );

  /* ---- companies ---- */
  const OWN: Record<string, string> = {
    publicly_listed: "public-listed",
    privately_held: "private",
    state_controlled_unlisted: "state-owned",
  };
  const companies = d.organizations.map((o: Raw) => ({
    slug: companySlug.get(o.stable_id),
    name: o.name,
    countryCode: o.country ?? "", // "" = headquarters not recorded
    roles: [...new Set((o.roles ?? []).map(role))],
    ownership: OWN[o.listing_status] ?? (o.org_type === "government_agency" ? "government" : "unknown"),
    orgType: o.org_type,
    ...(o.ticker ? { tickers: [`${o.exchange ? `${o.exchange}: ` : ""}${o.ticker}`] } : {}),
    ...(o.website ? { website: o.website } : {}),
    ...(o.aliases?.length ? { aliases: o.aliases } : {}),
    ...(o.ownership_notes ? { ownershipNotes: o.ownership_notes } : {}),
    ...(o.milestones?.length
      ? { milestones: o.milestones.map((m: Raw) => ({ date: m.date, text: m.text, sourceId: knownSources.has(m.source) ? m.source : undefined })) }
      : {}),
    summary: lead(o.summary),
    recordNotes: o.summary,
    provenance: prov(o, `${BASE}/companies/${o.slug}/`),
  }));

  /* ---- designs ---- */
  const FAMILY: Record<string, string> = { other: "Other" };
  const designs = d.designs.map((x: Raw) => {
    const vendors = (x.vendor_ids ?? []).filter((v: string) => companySlug.has(v));
    const origin = vendors.map((v: string) => orgById.get(v)?.country).find(Boolean);
    return {
      slug: designSlug.get(x.stable_id),
      name: x.name,
      ...(x.aliases?.length ? { aliases: x.aliases } : {}),
      family: FAMILY[x.technology_family] ?? x.technology_family,
      coolant: COOLANT[x.coolant] ?? x.coolant,
      spectrum: x.neutron_spectrum ?? "unknown",
      ...(x.fuel_form ? { fuel: x.fuel_form } : {}),
      ...(x.enrichment_text ? { enrichmentText: x.enrichment_text } : {}),
      moduleMWe: x.module_electrical_mwe ?? null,
      moduleMWeBasis: BASIS[x.module_electrical_basis] ?? "unknown",
      moduleMWt: x.module_thermal_mwth ?? null,
      designClass: x.design_class,
      ...(x.design_status_text ? { statusText: x.design_status_text } : {}),
      applications: [],
      vendorSlugs: vendors.map((v: string) => companySlug.get(v)),
      ...(origin ? { originCountry: origin } : {}),
      keyFeatures: [],
      summary: lead(x.summary),
      recordNotes: x.summary,
      provenance: prov(x, `${BASE}/designs/${x.stable_id}/`),
    };
  });

  /* ---- developments (events) ---- */
  const developments = d.events
    .filter((e: Raw) => projectSlug.has(e.project_id) && e.date?.value)
    .map((e: Raw) => ({
      slug: e.stable_id.replace(/^evt-/, ""),
      name: e.name,
      projectSlug: projectSlug.get(e.project_id),
      date: dv(e.date),
      eventType: e.event_type,
      summary: e.summary,
      provenance: prov(e, `${BASE}/updates.html#update-${e.stable_id}`),
    }));

  /* ---- projects ---- */
  const projects = d.projects.map((p: Raw) => {
    const site = siteById.get(p.site_id);
    const undisclosed = !site || site.location_precision === "undisclosed" || site.lat == null;
    const companies: { companySlug: string; role: string }[] = [];
    const add = (id: string, r: string) => {
      const s = companySlug.get(id);
      if (s && !companies.some((c) => c.companySlug === s && c.role === r)) companies.push({ companySlug: s, role: r });
    };
    (p.vendor_ids ?? []).forEach((v: string) => add(v, "vendor"));
    (p.operator_ids ?? []).forEach((v: string) => add(v, "operator"));
    (p.participant_roles ?? []).forEach((r: Raw) => add(r.organization_id, role(r.role)));
    const evts = d.events.filter((e: Raw) => e.project_id === p.stable_id);
    const cs = evts
      .filter((e: Raw) => e.event_type === "construction_start" && e.date?.basis === "actual")
      .map((e: Raw) => e.date.value)
      .sort()[0];
    const cod = p.commercial_operation?.value ?? p.planned_commercial_operation?.value;
    return {
      slug: projectSlug.get(p.stable_id),
      name: p.name,
      shortName: p.name.replace(/\s*\([^)]*\)\s*$/, ""),
      stage: p.stage === "cancelled" ? "canceled" : p.stage,
      countryCode: p.country,
      region: site?.admin1 ?? "",
      site: site && site.location_precision !== "undisclosed" ? site.name : "Undisclosed site",
      location: undisclosed ? null : { lat: site.lat, lng: site.lon },
      locationPrecision: site?.location_precision ?? "undisclosed",
      designSlug: designSlug.get(p.design_id) ?? null,
      units: p.module_count_planned ?? null,
      ...(p.module_count_operating != null ? { unitsOperating: p.module_count_operating } : {}),
      capacityMWe: p.electrical_mwe ?? p.derived_electrical_mwe ?? null,
      ...(p.electrical_mwe == null && p.derived_electrical_mwe != null ? { capacityDerived: true } : {}),
      capacityBasis: BASIS[p.electrical_basis] ?? "unknown",
      capacityScope: p.capacity_scope ?? "unknown",
      thermalMWt: p.thermal_mwth ?? null,
      designClass: p.design_class,
      ...(p.purpose ? { purpose: p.purpose } : {}),
      applications: p.purpose === "research_test" ? ["research-demo"] : [],
      companies,
      ...(cs ? { constructionStart: cs } : {}),
      ...(cod ? { commercialOperation: cod } : {}),
      ...(p.construction_permit?.value ? { constructionPermit: p.construction_permit.value } : {}),
      timeline: [],
      summary: lead(p.summary),
      recordNotes: p.summary,
      provenance: prov(p, `${BASE}/projects/${p.slug}/`),
    };
  });

  /* ---- regulatory actions ---- */
  const regulatoryActions = d.regulatory_actions.map((r: Raw) => ({
    slug: r.stable_id.replace(/^reg-/, ""),
    name: r.name,
    actionType: r.action_type,
    status: r.status,
    ...(r.status_note ? { statusNote: r.status_note } : {}),
    regulator: r.regulator,
    countryCode: r.country,
    ...(projectSlug.has(r.project_id) ? { projectSlug: projectSlug.get(r.project_id) } : {}),
    ...(designSlug.has(r.design_id) ? { designSlug: designSlug.get(r.design_id) } : {}),
    permissionStage: r.permission_stage,
    appliesTo: r.applies_to,
    ...(dv(r.submitted_date) ? { submitted: dv(r.submitted_date) } : {}),
    ...(dv(r.decision_date) ? { decision: dv(r.decision_date) } : {}),
    ...(r.docket?.length ? { docket: ([] as string[]).concat(r.docket) } : {}),
    ...(r.permit_numbers?.length ? { permitNumbers: ([] as string[]).concat(r.permit_numbers) } : {}),
    summary: r.summary,
    provenance: prov(r, `${BASE}/design-approvals.html`),
  }));

  /* ---- policies ---- */
  const polSlug = new Map<string, string>(d.policies.map((p: Raw) => [p.stable_id, p.slug]));
  const policies = d.policies.map((p: Raw) => ({
    slug: p.slug,
    name: p.name,
    shortLabel: p.short_label,
    category: p.category,
    instrumentType: p.instrument_type,
    jurisdiction: p.jurisdiction,
    jurisdictionLevel: p.jurisdiction_level,
    issuingAuthority: p.issuing_authority,
    ...(p.citation ? { citation: p.citation } : {}),
    ...(p.legal_scope ? { legalScope: p.legal_scope } : {}),
    status: p.status,
    ...(dv(p.effective_date) ? { effectiveDate: dv(p.effective_date) } : {}),
    lifecycle: (p.lifecycle ?? []).map((l: Raw) => ({ event: l.event, ...(dv(l.date) ? { date: dv(l.date) } : {}) })),
    ...(p.unapproved ? { limits: p.unapproved } : {}),
    related: (p.related ?? []).filter((r: Raw) => polSlug.has(r.policy_id)).map((r: Raw) => ({ policySlug: polSlug.get(r.policy_id), relation: r.relation })),
    summary: p.summary,
    provenance: prov(p, `${BASE}/policy/${p.slug}/`),
  }));

  /* ---- programmes / agreements ---- */
  const programmes = d.programmes.map((g: Raw) => ({
    slug: g.slug,
    name: g.name,
    programmeType: g.programme_type,
    countryCodes: g.countries ?? [],
    participants: (g.participants ?? [])
      .filter((x: Raw) => companySlug.has(x.organization_id))
      .map((x: Raw) => ({ companySlug: companySlug.get(x.organization_id), role: role(x.role) })),
    designSlugs: (g.design_ids ?? []).filter((x: string) => designSlug.has(x)).map((x: string) => designSlug.get(x)),
    ...(g.design_names?.length ? { designNames: g.design_names } : {}),
    projectSlugs: (g.related_project_ids ?? []).filter((x: string) => projectSlug.has(x)).map((x: string) => projectSlug.get(x)),
    ...(dv(g.announced) ? { announced: dv(g.announced) } : {}),
    status: g.status,
    ...(g.status_note ? { statusNote: g.status_note } : {}),
    ...(g.scale_text ? { scale: g.scale_text } : {}),
    summary: g.summary,
    provenance: prov(g, `${BASE}/programmes/${g.slug}/`),
  }));

  const missingDesign = projects.filter((p: Raw) => !p.designSlug).map((p: Raw) => p.slug);
  const meta = {
    source: `${BASE}/data/smrmap-dataset.json`,
    license: d.meta.license,
    licenseUrl: d.meta.license_url,
    publisher: d.meta.publisher,
    datasetName: d.meta.dataset_name,
    buildDate: d.meta.build_date,
    coverageGenerated: d.meta.generated,
    fingerprint: d.meta.dataset_fingerprint,
    sha256: createHash("sha256").update(buf).digest("hex"),
    importedAt: new Date().toISOString().slice(0, 10),
    coverageStatement: d.meta.coverage_statement,
    smrInclusion: d.meta.smr_inclusion,
    attribution: d.meta.attribution,
  };

  const bundle = { meta, sources, companies, designs, projects, developments, regulatoryActions, policies, programmes };
  if (!existsSync(dirname(OUT))) mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify(bundle));
  console.log(
    `✓ SMRMap ${meta.buildDate}: ${projects.length} projects, ${designs.length} designs, ${companies.length} companies, ` +
      `${developments.length} developments, ${regulatoryActions.length} licensing actions, ${policies.length} policies, ` +
      `${programmes.length} programmes, ${Object.keys(sources).length} sources → ${OUT.replace(ROOT, ".")} (${(JSON.stringify(bundle).length / 1e6).toFixed(1)} MB)`,
  );
  if (missingDesign.length) console.log(`  projects without a design record: ${missingDesign.join(", ")}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
