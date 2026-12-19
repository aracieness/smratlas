/**
 * SMR Atlas — core data schema.
 *
 * Every entity has a stable `slug` (URL key + foreign key). Relations are
 * expressed as slug references so the same shape maps 1:1 onto relational
 * tables later (Supabase/PostgreSQL): one table per entity, join tables for
 * the array relations (project_companies, design_companies, ...).
 */

/* ------------------------------------------------------------------ */
/* Shared primitives                                                   */
/* ------------------------------------------------------------------ */

/** ISO 8601 date: "2025-04-04", "2025-05" or "2025". Pair with `DatePrecision`. */
export type ISODate = string;

export type DatePrecision = "day" | "month" | "quarter" | "year" | "decade";

/** ISO 3166-1 alpha-2 country code, upper case ("CA", "US", "GB"). */
export type CountryCode = string;

export interface GeoPoint {
  lat: number;
  lng: number;
}

/** A citable public source. Prefer primary sources (regulator, IAEA, operator). */
export interface SourceRef {
  title: string;
  url: string;
  publisher: SourcePublisher;
  /** When the source was published, if known. */
  date?: ISODate;
  /** Stable source id (SMRMap `src-…` ids are kept for traceability). */
  id?: string;
  /** Source class, e.g. regulator_primary, company_primary, reputable_press. */
  sourceClass?: string;
  /** Date the source was last opened by the compiler. */
  accessed?: ISODate;
}

export type SourcePublisher =
  | "IAEA ARIS"
  | "IAEA PRIS"
  | "IAEA"
  | "US NRC"
  | "CNSC"
  | "ONR"
  | "NNSA"
  | "Government"
  | "Operator"
  | "Vendor"
  | "World Nuclear News"
  | "World Nuclear Association"
  | "Other"
  // Imported sources keep their publisher's own name.
  | (string & {});

/** Data provenance carried by every top-level record. */
export interface Provenance {
  sources: SourceRef[];
  /** Last date a human checked this record against its sources. */
  lastVerified: ISODate;
  /** Free-text caveat shown next to the record ("status pending NRC decision"). */
  notes?: string;
  /** Compiler's confidence in the record, when stated by the source dataset. */
  confidence?: "high" | "medium" | "low";
  /** Where the record comes from: Atlas curation, the SMRMap dataset, or both merged. */
  origin?: "atlas" | "smrmap" | "atlas+smrmap";
  /** SMRMap stable id (prj-/dsn-/org-/pol-/prg-/reg-), for attribution and re-import. */
  smrmapId?: string;
  /** Record page on smrmap.com (attribution link). */
  smrmapUrl?: string;
}

/** Electrical capacity basis as stated by sources. "unknown" is never treated as net. */
export type CapacityBasis = "net" | "gross" | "nameplate" | "thermal-only" | "unknown";

/* ------------------------------------------------------------------ */
/* Enumerations                                                        */
/* ------------------------------------------------------------------ */

/**
 * Project lifecycle stage. Order matters: it drives KPI bar order, legend
 * order and default sort. Colors live in `src/data/stages.ts`.
 */
export const PROJECT_STAGES = [
  "operating",
  "commissioning",
  "construction",
  "licensing",
  "siting",
  "announced",
  "suspended",
  "canceled",
  "deferred",
] as const;
export type ProjectStage = (typeof PROJECT_STAGES)[number];

/** Reactor technology family (IAEA ARIS-aligned grouping). */
export const REACTOR_FAMILIES = [
  "iPWR",
  "PWR",
  "BWR",
  "HTGR",
  "SFR",
  "LFR",
  "MSR",
  "FHR",
  "GFR",
  "HPR",
  "Other",
] as const;
export type ReactorFamily = (typeof REACTOR_FAMILIES)[number];

export const COOLANTS = [
  "light-water",
  "heavy-water",
  "helium",
  "sodium",
  "lead",
  "lead-bismuth",
  "molten-salt",
  "heat-pipe-sodium",
  "co2",
  "sodium-potassium",
  "other",
  "unknown",
] as const;
export type Coolant = (typeof COOLANTS)[number];

export const NEUTRON_SPECTRA = ["thermal", "fast", "epithermal", "unknown"] as const;
export type NeutronSpectrum = (typeof NEUTRON_SPECTRA)[number];

export type FuelType =
  | "UO2"
  | "TRISO"
  | "HALEU-metal"
  | "MOX"
  | "nitride"
  | "molten-salt-fuel"
  | "other";

export type Deployment = "land" | "floating" | "marine" | "transportable";

/** Primary purpose of the plant. A project can serve several. */
export type Application =
  | "electricity"
  | "process-heat"
  | "district-heating"
  | "hydrogen"
  | "desalination"
  | "data-center"
  | "remote-power"
  | "research-demo"
  | "coal-to-nuclear";

export type CompanyRole =
  | "vendor"
  | "owner"
  | "operator"
  | "utility"
  | "epc"
  | "fuel-supplier"
  | "investor"
  | "offtaker"
  | "research"
  | "government-agency"
  | "reactor-developer"
  | "customer"
  | "project-proposer"
  | "manufacturer"
  | "industrial-host"
  | "contractor"
  | "other";

export type UpdateCategory =
  | "regulatory"
  | "construction"
  | "milestone"
  | "policy"
  | "agreement"
  | "financing"
  | "cancellation"
  | "announcement"
  | "development";

/* ------------------------------------------------------------------ */
/* Entities                                                            */
/* ------------------------------------------------------------------ */

/** Schematic vessel geometry used by the "Vessels to Scale" SVG module. */
export interface VesselGeometry {
  /** Reactor pressure vessel / reactor vessel height in metres. */
  heightM: number;
  /** Outer diameter in metres. */
  diameterM: number;
  /** True when the figure is a public approximation rather than a vendor spec. */
  approximate: boolean;
}

export interface Design {
  slug: string;
  name: string;
  /** Alternate names used for search ("Natrium", "Natrium Reactor"). */
  aliases?: string[];
  family: ReactorFamily;
  coolant: Coolant;
  moderator?: "light-water" | "graphite" | "heavy-water" | "none";
  spectrum: NeutronSpectrum;
  /** Fuel form: a FuelType code for curated records, the source's wording for imported ones. */
  fuel?: FuelType | (string & {});
  /** Enrichment range in % U-235 (e.g. [4.95, 4.95] or [15.5, 19.75]). */
  enrichmentPct?: [number, number];
  /** Enrichment as worded by the source, when not a clean range. */
  enrichmentText?: string;
  /** Electrical output per module, MWe; null when no source states it. */
  moduleMWe: number | null;
  moduleMWeBasis?: CapacityBasis;
  /** Thermal output per module, MWt; null when unknown. */
  moduleMWt: number | null;
  /** "microreactor" designs are labeled separately from SMRs. */
  designClass?: "smr" | "microreactor";
  /** Development / licensing status as worded by the source. */
  statusText?: string;
  /** Longer sourced record text (e.g. SMRMap summary), shown under "Record details". */
  recordNotes?: string;
  /** Typical modules per plant as marketed by the vendor. */
  typicalUnitsPerPlant?: number;
  deployment?: Deployment;
  applications: Application[];
  vendorSlugs: string[];
  /** Vendor's home country; undefined when not recorded. */
  originCountry?: CountryCode;
  vessel?: VesselGeometry;
  /** Notable safety/engineering features, one short phrase each. */
  keyFeatures: string[];
  summary: string;
  /** IAEA ARIS design page, if the design is listed. */
  arisUrl?: string;
  provenance: Provenance;
}

export interface Milestone {
  date: ISODate;
  precision: DatePrecision;
  label: string;
  /** True for forward-looking targets (planned COD etc.). */
  planned?: boolean;
  source?: SourceRef;
  /** Event type, e.g. construction_start, first_criticality, regulatory_step. */
  type?: string;
  /** Longer description of the event. */
  detail?: string;
  /** All sources for the event (imported events can cite several). */
  sources?: SourceRef[];
}

export interface ProjectCompanyLink {
  companySlug: string;
  role: CompanyRole;
}

export interface Project {
  slug: string;
  name: string;
  /** Short display name for cards & map tooltips. */
  shortName: string;
  stage: ProjectStage;
  /** Free-text stage nuance ("Site prep underway; nuclear construction pending CP"). */
  stageDetail?: string;
  countryCode: CountryCode;
  /** First-level region (state/province); "" when unknown. */
  region: string;
  /** Site name (city / existing plant); "Undisclosed site" when the source names none. */
  site: string;
  /** null when the site is undisclosed. */
  location: GeoPoint | null;
  locationPrecision?: "exact" | "site_area" | "locality" | "region" | "undisclosed";
  /** null when the source names no design (vendor not selected or undisclosed). */
  designSlug: string | null;
  /** Planned modules/units; null when not stated. */
  units: number | null;
  unitsOperating?: number;
  /** Planned electrical capacity for the recorded scope, MWe; null when not recorded (never 0). */
  capacityMWe: number | null;
  capacityBasis: CapacityBasis;
  /** True when the figure is the source's own derivation (e.g. modules × module rating). */
  capacityDerived?: boolean;
  /** Whether capacityMWe covers the whole plant or a single module/unit. */
  capacityScope?: "plant" | "module" | "unit" | "unknown";
  thermalMWt?: number | null;
  designClass?: "smr" | "microreactor";
  purpose?: "power" | "research_test";
  /** Longer sourced record text (e.g. SMRMap summary). */
  recordNotes?: string;
  constructionPermit?: ISODate;
  applications: Application[];
  companies: ProjectCompanyLink[];
  /** Year construction started (first nuclear concrete or regulator-recognised start). */
  constructionStart?: ISODate;
  /** Commercial operation date — actual if operating, target otherwise. */
  commercialOperation?: ISODate;
  /** Regulatory docket / licence identifiers (NRC docket no., CNSC licence no.). */
  licensing?: { authority: string; reference: string; url?: string }[];
  timeline: Milestone[];
  summary: string;
  /** IAEA PRIS reactor page, for grid-connected units. */
  prisUrl?: string;
  featured?: boolean;
  provenance: Provenance;
}

export interface Company {
  slug: string;
  name: string;
  shortName?: string;
  countryCode: CountryCode;
  roles: CompanyRole[];
  ownership: "public-listed" | "private" | "state-owned" | "government" | "cooperative" | "unknown";
  /** Organization type as classified by the source dataset. */
  orgType?: string;
  aliases?: string[];
  /** Dated company milestones (imported). */
  milestones?: { date: ISODate; text: string; source?: SourceRef }[];
  ownershipNotes?: string;
  /** Stock ticker(s) where listed, e.g. ["NYSE: SMR"]. */
  tickers?: string[];
  founded?: number;
  website?: string;
  summary: string;
  provenance: Provenance;
}

export interface Country {
  code: CountryCode;
  slug: string;
  name: string;
  /** Emoji flag (unused in UI: Windows renders flags as letters). */
  flag?: string;
  region: "North America" | "South America" | "Europe" | "Asia" | "Middle East" | "Africa" | "Oceania";
  /** Nuclear regulator; undefined when not recorded. */
  regulator?: { name: string; acronym: string; url?: string };
  /** Operating nuclear power reactors (all sizes), for context. From IAEA PRIS. */
  operatingReactors?: number;
  /** Short neutral summary of national SMR policy; undefined when not written yet. */
  policySummary?: string;
  provenance: Provenance;
}

export interface Update {
  slug: string;
  date: ISODate;
  precision: DatePrecision;
  title: string;
  summary: string;
  category: UpdateCategory;
  countryCodes: CountryCode[];
  projectSlugs: string[];
  companySlugs: string[];
  designSlugs: string[];
  source: SourceRef;
}

/* ------------------------------------------------------------------ */
/* Presentation metadata                                               */
/* ------------------------------------------------------------------ */

export interface StageMeta {
  id: ProjectStage;
  label: string;
  /** Hex color used for badges, map pins and charts. */
  color: string;
  /** Group for the KPI bar ("suspended" + "canceled" + "deferred" share one card). */
  kpiGroup: "operating" | "commissioning" | "construction" | "licensing" | "siting" | "announced" | "inactive";
  description: string;
}

export interface FamilyMeta {
  id: ReactorFamily;
  label: string;
  longName: string;
  description: string;
}

/* ------------------------------------------------------------------ */
/* Imported entities (SMRMap dataset, CC BY 4.0) and news              */
/* ------------------------------------------------------------------ */

/** A date with its precision and whether it is achieved or a target. */
export interface DatedValue {
  date: ISODate;
  precision: DatePrecision;
  /** actual = happened; planned/target/estimated = forward-looking. */
  basis?: "actual" | "planned" | "target" | "estimated" | (string & {});
}

/** A regulator's licensing / permission action on a project or design. */
export interface RegulatoryAction {
  slug: string;
  name: string;
  /** e.g. construction_permit, design_certification, generic_design_assessment. */
  actionType: string;
  /** approved | under_review | completed | submitted | denied | superseded | on_hold */
  status: string;
  statusNote?: string;
  regulator: string;
  countryCode: CountryCode;
  projectSlug?: string;
  designSlug?: string;
  /** site_permission | construction_permission | design_assessment | operating_authority | … */
  permissionStage: string;
  appliesTo?: string;
  submitted?: DatedValue;
  decision?: DatedValue;
  docket?: string[];
  permitNumbers?: string[];
  summary: string;
  provenance: Provenance;
}

/** A law, rule, order, funding programme or guidance relevant to SMRs. */
export interface Policy {
  slug: string;
  name: string;
  shortLabel: string;
  /** enacted_binding | proposed | funding_programme | regulatory_guidance | funding_award */
  category: string;
  instrumentType: string;
  /** ISO country code, sub-national code ("US-TX") or "EU". */
  jurisdiction: string;
  jurisdictionLevel: string;
  issuingAuthority: string;
  citation?: string;
  legalScope?: string;
  status: string;
  effectiveDate?: DatedValue;
  lifecycle: { event: string; date?: DatedValue }[];
  /** What the instrument does not establish, per the source. */
  limits?: string;
  related: { policySlug: string; relation: string }[];
  summary: string;
  provenance: Provenance;
}

/** Agreement, MoU, feasibility study, national plan or government programme. */
export interface Programme {
  slug: string;
  name: string;
  /** cooperation_mou | feasibility_or_siting_study | government_programme | national_plan | … */
  programmeType: string;
  countryCodes: CountryCode[];
  participants: { companySlug: string; role: string }[];
  designSlugs: string[];
  /** Design names mentioned without a design record. */
  designNames?: string[];
  projectSlugs: string[];
  announced?: DatedValue;
  status: string;
  statusNote?: string;
  scale?: string;
  summary: string;
  provenance: Provenance;
}

/** Dated project development (event) shown in the history and updates feeds. */
export interface Development {
  slug: string;
  name: string;
  projectSlug: string;
  date: DatedValue;
  /** construction_start, first_criticality, announcement, regulatory_step, contract, … */
  eventType: string;
  summary: string;
  provenance: Provenance;
}

/** Entry of the public sources directory (documents cited by records). */
export interface SourceRecord {
  id: string;
  title: string;
  url: string;
  publisher: string;
  sourceClass: string;
  accessed?: ISODate;
  date?: DatedValue;
}

/** News article discovered from a publisher's RSS feed (metadata only, never full text). */
export interface NewsItem {
  /** Stable id derived from the canonical article URL. */
  id: string;
  title: string;
  url: string;
  publisher: string;
  publishedAt: string;
  /** Publisher section, e.g. "New Nuclear". */
  section?: string;
  /** Hot-linked article image from the feed, with the publisher's credit line. */
  image?: { url: string; credit?: string };
  /** Original SMR Atlas summary (never the publisher's text). */
  summary: string;
  summaryMethod: "llm" | "template";
  tags: { countries: CountryCode[]; companies: string[]; designs: string[]; projects: string[]; topics: string[] };
  /** Terms that made the article SMR-relevant. */
  matched: string[];
  firstSeen: string;
}
