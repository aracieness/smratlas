/**
 * Client-safe flat project row + CSV + filter helpers. No data imports here,
 * so client components (explorer, map, compare) stay small: the server builds
 * rows once (src/lib/rows.ts) and passes them down as props.
 */
import type { Application, CapacityBasis, Coolant, ProjectStage, ReactorFamily, StageMeta } from "@/types/smr";

export interface ProjectRow {
  slug: string;
  name: string;
  shortName: string;
  stage: ProjectStage;
  stageLabel: string;
  stageColor: string;
  kpiGroup: StageMeta["kpiGroup"];
  stageDetail?: string;
  countryCode: string;
  countryName: string;
  countrySlug: string;
  region: string;
  site: string;
  /** null when the site is undisclosed (not mapped). */
  lat: number | null;
  lng: number | null;
  designSlug: string | null;
  /** "Not recorded" when the source names no design. */
  designName: string;
  family: ReactorFamily | "none";
  familyLabel: string;
  coolant: Coolant;
  fuel: string;
  spectrum: string;
  units: number | null;
  /** MWe for the recorded scope; null = not recorded (never 0). */
  capacityMWe: number | null;
  capacityBasis: CapacityBasis;
  capacityScope: string;
  moduleMWe: number | null;
  moduleMWt: number | null;
  designClass?: "smr" | "microreactor";
  confidence?: "high" | "medium" | "low";
  constructionStart?: string;
  commercialOperation?: string;
  owners: string[];
  vendors: string[];
  /** All linked company slugs (owners, vendors, offtakers…) for the developer filter. */
  companySlugs: string[];
  applications: Application[];
  lastVerified: string;
}

/* ---------------- CSV ---------------- */

const escape = (v: unknown): string => {
  const s = v === undefined || v === null ? "" : Array.isArray(v) ? v.join("; ") : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const toCsv = (header: string[], rows: unknown[][]) =>
  // BOM so Excel opens UTF-8 correctly.
  "\uFEFF" + [header, ...rows].map((r) => r.map(escape).join(",")).join("\r\n") + "\r\n";

const CSV_COLUMNS: [string, (r: ProjectRow) => unknown][] = [
  ["slug", (r) => r.slug],
  ["name", (r) => r.name],
  ["stage", (r) => r.stageLabel],
  ["country", (r) => r.countryName],
  ["region", (r) => r.region],
  ["site", (r) => r.site],
  ["latitude", (r) => r.lat],
  ["longitude", (r) => r.lng],
  ["design", (r) => (r.designSlug ? r.designName : "")],
  ["family", (r) => r.familyLabel],
  ["coolant", (r) => r.coolant],
  ["units", (r) => r.units],
  ["capacity_mwe", (r) => r.capacityMWe],
  ["capacity_basis", (r) => (r.capacityMWe != null ? r.capacityBasis : "")],
  ["capacity_scope", (r) => (r.capacityMWe != null ? r.capacityScope : "")],
  ["design_class", (r) => r.designClass],
  ["confidence", (r) => r.confidence],
  ["construction_start", (r) => r.constructionStart],
  ["commercial_operation", (r) => r.commercialOperation],
  ["owners", (r) => r.owners],
  ["vendors", (r) => r.vendors],
  ["last_verified", (r) => r.lastVerified],
  ["url", (r) => `https://smratlas.com/projects/${r.slug}`],
];

export const rowsToCsv = (rows: ProjectRow[]) =>
  toCsv(
    CSV_COLUMNS.map(([h]) => h),
    rows.map((r) => CSV_COLUMNS.map(([, get]) => get(r))),
  );

/** Browser-only: trigger a file download of the given CSV text. */
export function downloadCsv(csv: string, filename: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/* ---------------- Filters (shared by /projects and /map) ---------------- */

export interface ProjectFilters {
  q: string;
  stage: string[]; // kpiGroup ids
  country: string[]; // ISO codes
  family: string[];
  coolant: string[];
  company: string[]; // company slugs
}

export const EMPTY_FILTERS: ProjectFilters = { q: "", stage: [], country: [], family: [], coolant: [], company: [] };
export const FILTER_KEYS = ["stage", "country", "family", "coolant", "company"] as const;
export type FilterKey = (typeof FILTER_KEYS)[number];

export function filtersFromParams(params: URLSearchParams | null): ProjectFilters {
  if (!params) return EMPTY_FILTERS;
  const list = (k: string) => (params.get(k) ?? "").split(",").filter(Boolean);
  return {
    q: params.get("q") ?? "",
    stage: list("stage"),
    country: list("country"),
    family: list("family"),
    coolant: list("coolant"),
    company: list("company"),
  };
}

export function filtersToQuery(f: ProjectFilters): string {
  const p = new URLSearchParams();
  if (f.q.trim()) p.set("q", f.q.trim());
  for (const k of FILTER_KEYS) if (f[k].length) p.set(k, f[k].join(","));
  const s = p.toString();
  return s ? `?${s.replace(/%2C/g, ",")}` : "";
}

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function applyFilters(rows: ProjectRow[], f: ProjectFilters): ProjectRow[] {
  const tokens = norm(f.q).split(/\s+/).filter(Boolean);
  return rows.filter((r) => {
    if (f.stage.length && !f.stage.includes(r.kpiGroup)) return false;
    if (f.country.length && !f.country.includes(r.countryCode)) return false;
    if (f.family.length && !f.family.includes(r.family)) return false;
    if (f.coolant.length && !f.coolant.includes(r.coolant)) return false;
    if (f.company.length && !f.company.some((c) => r.companySlugs.includes(c))) return false;
    if (tokens.length) {
      const hay = norm(
        [r.name, r.shortName, r.site, r.region, r.countryName, r.designName, r.familyLabel, ...r.owners, ...r.vendors].join(" "),
      );
      if (!tokens.every((t) => hay.includes(t))) return false;
    }
    return true;
  });
}

export const activeFilterCount = (f: ProjectFilters) =>
  FILTER_KEYS.reduce((n, k) => n + f[k].length, 0) + (f.q.trim() ? 1 : 0);

export const COOLANT_LABEL: Record<string, string> = {
  "light-water": "Light water",
  "heavy-water": "Heavy water",
  helium: "Helium",
  sodium: "Sodium",
  lead: "Lead",
  "lead-bismuth": "Lead-bismuth",
  "molten-salt": "Molten salt",
  "heat-pipe-sodium": "Heat pipe (Na)",
  co2: "CO₂",
  "sodium-potassium": "Sodium-potassium (NaK)",
  other: "Other",
  unknown: "Not recorded",
};

/** Summable capacity for a row (same rule as lib/data plantMWe): never multiplies module ratings. */
export function rowPlantMWe(r: ProjectRow): number | null {
  if (r.capacityMWe == null) return null;
  if (r.capacityScope === "module") return r.units === 1 ? r.capacityMWe : null;
  if (r.capacityScope === "unknown") return null;
  return r.capacityMWe;
}

/** "Unit" wording for a row's capacity figure. */
export const scopeLabel = (r: Pick<ProjectRow, "capacityScope">) => (r.capacityScope === "module" ? "per module" : r.capacityScope === "unit" ? "per unit" : "");

/** "300 MWe", "≈80 MWe (gross)" style label; "Not recorded" for null (never 0). */
export const BASIS_LABEL: Record<string, string> = { net: "net", gross: "gross", nameplate: "nameplate", "thermal-only": "thermal only", unknown: "basis not stated" };
export function formatMWe(v: number | null | undefined, basis?: string) {
  if (v == null) return "Not recorded";
  const n = `${v.toLocaleString("en-US")} MWe`;
  return basis && basis !== "net" && basis !== "unknown" ? `${n} (${BASIS_LABEL[basis] ?? basis})` : n;
}

/** Deterministic date label respecting precision (no locale → no hydration mismatch). */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** Formats ISO dates at any precision, plus SMRMap's "2026-Q3" quarters and "2030s" decades. */
export function formatDate(date?: string) {
  if (!date) return "—";
  if (/^\d{4}s$/.test(date)) return date;
  const [y, m, d] = date.split("-");
  if (m?.startsWith("Q")) return `${m} ${y}`;
  if (d) return `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`;
  if (m) return `${MONTHS[Number(m) - 1]} ${y}`;
  return y;
}
