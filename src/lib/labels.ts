/** Human-readable labels for coded values from the imported dataset. Client-safe (no data imports). */
import { formatDate } from "./rows-core";
import type { DatedValue } from "@/types/smr";

/** "construction_permit" → "Construction permit" for codes without an explicit label. */
export const humanize = (code?: string) => (code ? code.charAt(0).toUpperCase() + code.slice(1).replace(/[_-]+/g, " ") : "—");
const label = (map: Record<string, string>) => (code?: string) => (code ? (map[code] ?? humanize(code)) : "—");

export const actionTypeLabel = label({
  construction_permit: "Construction permit",
  environmental_decision: "Environmental decision",
  vendor_design_review: "Vendor design review",
  generic_design_assessment: "Generic design assessment",
  operating_licence: "Operating licence",
  licence_to_prepare_site: "Licence to prepare site",
  standard_design_approval: "Standard design approval",
  licence_to_construct: "Licence to construct",
  design_certification: "Design certification",
  other: "Other regulatory action",
});

export const permissionStageLabel = label({
  design_assessment: "Design assessment",
  construction_permission: "Construction permission",
  site_permission: "Site permission",
  environmental_decision: "Environmental decision",
  operating_authority: "Operating authority",
  other: "Other",
});

/** Regulatory status with a semantic color (CSS variable). */
export const REG_STATUS: Record<string, { label: string; color: string }> = {
  approved: { label: "Approved", color: "var(--stage-operating)" },
  completed: { label: "Review step completed", color: "var(--brand-teal)" },
  under_review: { label: "Under review", color: "var(--stage-licensing)" },
  submitted: { label: "Submitted", color: "var(--stage-siting)" },
  on_hold: { label: "On hold", color: "var(--stage-construction)" },
  denied: { label: "Denied", color: "var(--stage-inactive)" },
  superseded: { label: "Superseded", color: "var(--muted)" },
};
export const regStatus = (s: string) => REG_STATUS[s] ?? { label: humanize(s), color: "var(--muted)" };

export const programmeTypeLabel = label({
  cooperation_mou: "Cooperation / MoU",
  feasibility_or_siting_study: "Feasibility or siting study",
  government_programme: "Government programme",
  national_plan: "National plan",
  research_programme: "Research programme",
  customer_agreement: "Customer agreement",
  fleet_agreement: "Fleet agreement",
  selection_or_award: "Selection or award",
  regulatory_engagement: "Regulatory engagement",
  intergovernmental_agreement: "Intergovernmental agreement",
  fuel_supply: "Fuel supply",
});

export const PROGRAMME_TYPE_COLOR: Record<string, string> = {
  cooperation_mou: "var(--brand-teal)",
  feasibility_or_siting_study: "var(--stage-siting)",
  government_programme: "var(--brand-blue)",
  national_plan: "var(--brand-indigo)",
  research_programme: "var(--brand-sky)",
  customer_agreement: "var(--brand-emerald)",
  fleet_agreement: "var(--stage-construction)",
  selection_or_award: "var(--brand-amber)",
  regulatory_engagement: "var(--stage-licensing)",
  intergovernmental_agreement: "var(--brand-coral)",
  fuel_supply: "var(--muted)",
};

export const statusLabel = label({
  active: "Active",
  unknown: "Status not recorded",
  completed: "Completed",
  paused: "Paused",
  superseded: "Superseded",
  ended: "Ended",
  in_effect: "In effect",
  proposed: "Proposed",
  published: "Published",
  adopted_not_yet_effective: "Adopted, not yet in effect",
  awarded: "Awarded",
  selected: "Selected",
  failed: "Failed",
});

export const policyCategoryLabel = label({
  enacted_binding: "Enacted / binding",
  proposed: "Proposed",
  funding_programme: "Funding programme",
  regulatory_guidance: "Regulatory guidance",
  funding_award: "Funding award",
});

export const POLICY_CATEGORY_COLOR: Record<string, string> = {
  enacted_binding: "var(--brand-blue)",
  proposed: "var(--stage-siting)",
  funding_programme: "var(--brand-emerald)",
  regulatory_guidance: "var(--brand-teal)",
  funding_award: "var(--brand-amber)",
};

export const instrumentLabel = label({
  statute: "Statute",
  final_rule: "Final rule",
  executive_order: "Executive order",
  funding_programme: "Funding programme",
  proposed_rule: "Proposed rule",
  regulatory_guidance: "Regulatory guidance",
  award: "Award",
  consultation: "Consultation",
  commission_order: "Commission order",
  bill: "Bill",
  authorization_programme: "Authorization programme",
});

export const eventTypeLabel = label({
  other: "Development",
  announcement: "Announcement",
  regulatory_step: "Regulatory step",
  construction_start: "Construction start",
  first_criticality: "First criticality",
  contract: "Contract",
  commercial_operation: "Commercial operation",
  groundbreaking: "Groundbreaking",
  electricity_generation: "First electricity",
  grid_connection: "Grid connection",
  first_concrete: "First concrete",
  fid: "Final investment decision",
  cancellation: "Cancellation",
  schedule_change: "Schedule change",
  fuel_load: "Fuel load",
});

export const EVENT_TYPE_COLOR: Record<string, string> = {
  announcement: "var(--stage-announced)",
  regulatory_step: "var(--stage-licensing)",
  construction_start: "var(--stage-construction)",
  first_concrete: "var(--stage-construction)",
  groundbreaking: "var(--stage-construction)",
  first_criticality: "var(--stage-commissioning)",
  fuel_load: "var(--stage-commissioning)",
  grid_connection: "var(--stage-commissioning)",
  electricity_generation: "var(--stage-operating)",
  commercial_operation: "var(--stage-operating)",
  contract: "var(--brand-teal)",
  fid: "var(--brand-emerald)",
  cancellation: "var(--stage-inactive)",
  schedule_change: "var(--brand-amber)",
  other: "var(--brand-sky)",
};

export const sourceClassLabel = label({
  company_primary: "Company (primary)",
  government_primary: "Government (primary)",
  reputable_press: "Trade / news press",
  regulator_primary: "Regulator (primary)",
  iaea_or_nea: "IAEA / NEA",
  directory_or_aggregator: "Directory / aggregator",
  academic_primary: "Academic (primary)",
  peer_reviewed: "Peer-reviewed",
});

export const roleLabel = label({
  vendor: "Technology vendor",
  owner: "Owner",
  operator: "Operator",
  utility: "Utility",
  offtaker: "Offtaker",
  epc: "EPC",
  "fuel-supplier": "Fuel supplier",
  investor: "Investor",
  research: "Research",
  "government-agency": "Government",
  "reactor-developer": "Reactor developer",
  customer: "Customer",
  "project-proposer": "Project proposer",
  manufacturer: "Manufacturer",
  "industrial-host": "Industrial host",
  contractor: "Contractor",
  other: "Other role",
});

/** "4 Dec 2026", "2031 (planned)" — keeps precision and marks targets. */
export function formatDated(v?: DatedValue) {
  if (!v) return "—";
  const d = formatDate(v.date);
  return v.basis && v.basis !== "actual" ? `${d} (${v.basis})` : d;
}

export const CONFIDENCE_LABEL: Record<string, string> = { high: "High confidence", medium: "Medium confidence", low: "Low confidence" };
