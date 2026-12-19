import type { FamilyMeta, ProjectStage, ReactorFamily, StageMeta } from "@/types/smr";

/**
 * Stage palette — single source of truth for badges, map pins, KPI cards
 * and charts. Mirrored as --stage-* CSS variables in src/app/globals.css.
 */
export const STAGES: Record<ProjectStage, StageMeta> = {
  operating: {
    id: "operating",
    label: "Operating",
    color: "#35B86B",
    kpiGroup: "operating",
    description: "Grid-connected or delivering heat in commercial operation.",
  },
  commissioning: {
    id: "commissioning",
    label: "Commissioning",
    color: "#00A6A6",
    kpiGroup: "commissioning",
    description: "Construction complete; fuel load, start-up testing or first criticality.",
  },
  construction: {
    id: "construction",
    label: "Construction",
    color: "#F0A52B",
    kpiGroup: "construction",
    description: "Nuclear construction underway under a regulator-issued licence or permit.",
  },
  licensing: {
    id: "licensing",
    label: "Licensing",
    color: "#2586C5",
    kpiGroup: "licensing",
    description: "Construction/site licence application submitted and under regulatory review.",
  },
  siting: {
    id: "siting",
    label: "Siting",
    color: "#8B75C9",
    kpiGroup: "siting",
    description: "Site selected; site characterisation, environmental assessment or pre-licensing.",
  },
  announced: {
    id: "announced",
    label: "Announced",
    color: "#C06BCB",
    kpiGroup: "announced",
    description: "Publicly announced intent, MoU or agreement; no site-specific licensing yet.",
  },
  suspended: {
    id: "suspended",
    label: "Suspended",
    color: "#E66B45",
    kpiGroup: "inactive",
    description: "Work halted pending funding, policy or regulatory decisions.",
  },
  canceled: {
    id: "canceled",
    label: "Canceled",
    color: "#E66B45",
    kpiGroup: "inactive",
    description: "Project formally terminated by its sponsors.",
  },
  deferred: {
    id: "deferred",
    label: "Deferred",
    color: "#E66B45",
    kpiGroup: "inactive",
    description: "Postponed indefinitely without formal cancellation.",
  },
};

export const FAMILIES: Record<ReactorFamily, FamilyMeta> = {
  iPWR: {
    id: "iPWR",
    label: "iPWR",
    longName: "Integral Pressurized Water Reactor",
    description: "Steam generators and pressuriser inside the reactor vessel; no large primary piping.",
  },
  PWR: {
    id: "PWR",
    label: "PWR",
    longName: "Pressurized Water Reactor",
    description: "Compact loop-type light-water reactor with external steam generators.",
  },
  BWR: {
    id: "BWR",
    label: "BWR",
    longName: "Boiling Water Reactor",
    description: "Water boils in the core and drives the turbine directly; natural circulation in many SMRs.",
  },
  HTGR: {
    id: "HTGR",
    label: "HTGR",
    longName: "High-Temperature Gas-cooled Reactor",
    description: "Helium-cooled, graphite-moderated; TRISO fuel; outlet temperatures of 700 °C+.",
  },
  SFR: {
    id: "SFR",
    label: "SFR",
    longName: "Sodium-cooled Fast Reactor",
    description: "Liquid sodium coolant at low pressure; fast spectrum enables high fuel utilisation.",
  },
  LFR: {
    id: "LFR",
    label: "LFR",
    longName: "Lead-cooled Fast Reactor",
    description: "Lead or lead-bismuth coolant; high boiling point and chemically inert with water.",
  },
  MSR: {
    id: "MSR",
    label: "MSR",
    longName: "Molten Salt Reactor",
    description: "Fuel dissolved in, or cooled by, molten fluoride or chloride salts at atmospheric pressure.",
  },
  FHR: {
    id: "FHR",
    label: "FHR",
    longName: "Fluoride salt-cooled High-temperature Reactor",
    description: "Solid TRISO pebble fuel cooled by clean molten fluoride salt (Flibe).",
  },
  GFR: {
    id: "GFR",
    label: "GFR",
    longName: "Gas-cooled Fast Reactor",
    description: "Helium or CO₂ coolant with a fast neutron spectrum.",
  },
  HPR: {
    id: "HPR",
    label: "Heat-pipe",
    longName: "Heat-pipe Microreactor",
    description: "Passive sodium heat pipes move heat from a solid core; no pumps; transportable.",
  },
  Other: {
    id: "Other",
    label: "Other",
    longName: "Other or unclassified technology",
    description: "Designs the source does not assign to a main family: heat-pipe and other microreactors, novel or undisclosed concepts.",
  },
};

/** Stage order for legends, KPI bar and sorting. */
export const STAGE_ORDER = Object.keys(STAGES) as ProjectStage[];

/** KPI bar cards: one per stage, with suspended/canceled/deferred merged into "inactive". */
export const KPI_GROUPS: { id: StageMeta["kpiGroup"]; label: string; color: string }[] = [
  { id: "operating", label: "Operating", color: "#35B86B" },
  { id: "commissioning", label: "Commissioning", color: "#00A6A6" },
  { id: "construction", label: "Construction", color: "#F0A52B" },
  { id: "licensing", label: "Licensing", color: "#2586C5" },
  { id: "siting", label: "Siting", color: "#8B75C9" },
  { id: "announced", label: "Announced", color: "#C06BCB" },
  { id: "inactive", label: "Inactive", color: "#E66B45" },
];
