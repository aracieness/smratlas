/**
 * Atlas revisions: hand-checked changes applied on top of the generated dataset.
 *
 * Keep them here, not in ./generated, so a re-import never overwrites them.
 * Every changed fact cites a source opened on REVIEW_DATE. When a re-import
 * already contains a change, delete its entry.
 */
import type { Company, Design, Development, Project, SourceRecord, SourceRef } from "@/types/smr";

/** Date of this review; also the site's "Last updated" date. */
export const REVIEW_DATE = "2026-12-23";

const src = (id: string, title: string, url: string, publisher: string, date: string, sourceClass: string): SourceRecord => ({
  id: `src-atlas-${id}`,
  title,
  url,
  publisher,
  sourceClass,
  accessed: REVIEW_DATE,
  date: { date, precision: "day" },
});

const S = {
  marvelDoe: src("doe-marvel-criticality-20261218", "DOE's MARVEL Microreactor Achieves Criticality at Idaho National Laboratory", "https://www.energy.gov/node/4861960", "U.S. Department of Energy", "2026-12-18", "government_primary"),
  marvelWnn: src("wnn-marvel-criticality-20261221", "First criticality for MARVEL research reactor", "https://www.world-nuclear-news.org/articles/first-criticality-for-marvel-research-reactor", "World Nuclear News", "2026-12-21", "reputable_press"),
  kaleidosDoe: src("doe-kaleidos-criticality-20261216", "Department of Energy's Office of Nuclear Energy Celebrates Radiant Microreactor Achieving Criticality", "https://www.energy.gov/node/4861947", "U.S. Department of Energy", "2026-12-16", "government_primary"),
  kaleidosWnn: src("wnn-kaleidos-criticality-20261217", "First criticality for Kaleidos microreactor", "https://www.world-nuclear-news.org/articles/first-criticality-for-kaleidos-microreactor", "World Nuclear News", "2026-12-17", "reputable_press"),
  beaverVistra: src("vistra-beaver-valley-20261221", "Vistra, Amazon, and X-energy Partner to Advance Development of 1-Gigawatt Advanced Nuclear Project in PJM", "https://www.sec.gov/Archives/edgar/data/0001692819/000114036126048913/ef20088225_ex99-1.htm", "Vistra Corp. / SEC EDGAR", "2026-12-21", "company_primary"),
  beaverWnn: src("wnn-beaver-valley-20261221", "Amazon, Vistra, X-energy announce Pennsylvania SMR project", "https://www.world-nuclear-news.org/articles/amazon-vistra-x-energy-announce-pennsylvania-smr-project", "World Nuclear News", "2026-12-21", "reputable_press"),
  darlingtonWnn: src("wnn-darlington-revision-20261111", "OPG set to revise timeline and cost of first SMR unit", "https://www.world-nuclear-news.org/articles/opg-to-revise-timeline-and-cost-of-first-smr-unit", "World Nuclear News", "2026-11-11", "reputable_press"),
  patnowWnn: src("wnn-patnow-application-20261216", "Approval sought for Polish SMR project", "https://www.world-nuclear-news.org/articles/approval-sought-for-polish-smr-project", "World Nuclear News", "2026-12-16", "reputable_press"),
  patnowZg: src("zg-patnow-application-20261215", "PAK BWRX S.A. applies for a decision-in-principle for six SMRs at Pątnów (in Polish)", "https://zielonagospodarka.pl/pak-bwrx-sa-zlozyla-wniosek-o-wydanie-decyzji-zasadniczej-na-budowe-szesciu-smr-w-patnowie-24124", "ZielonaGospodarka.pl", "2026-12-15", "reputable_press"),
};
export const revisionSources: SourceRecord[] = Object.values(S);

const ref = ({ date, ...s }: SourceRecord): SourceRef => ({ ...s, date: date?.date });

type Patch<T> = Partial<Omit<T, "slug" | "provenance">> & { sources?: SourceRecord[] };

const projectPatches: Record<string, Patch<Project>> = {
  "inl-marvel": {
    stage: "commissioning",
    summary:
      "DOE test reactor at Idaho National Laboratory's Transient Reactor Test Facility, designed for 85 kW thermal and about 10 kW electric. It reached zero-power criticality on 17 December 2026; full-power operation is planned for late 2027.",
    recordNotes:
      "MARVEL is a DOE test reactor at INL's Transient Reactor Test Facility: sodium-potassium cooled by natural circulation, not a commercial plant. DOE says it reached zero-power criticality on 17 December 2026. This was a dry configuration without coolant, so no useful heat or electricity has been produced yet. DOE lists further startup testing, commissioning of the cooling and power conversion systems and preparation for industry experiments as the next steps, without dates; World Nuclear News reports full-power operation is planned for late 2027. An earlier DOE project page expected criticality in 2027, full power in 2028 and a process-heat stage likely in 2029. The stored ratings (85 kWth and 10 kWe) follow DOE's project page; an INL release of 11 March 2026 instead gave 85–100 kWth and approximately 20 kWe. Neither says whether the electrical figure is gross or net. DOE issued a finding of no significant impact on 12 November 2021 (DOE/EA-2146), which is an environmental finding, not a safety authorization. INL reported DOE approval of the preliminary and final documented safety analyses in March and October 2026.",
    sources: [S.marvelDoe, S.marvelWnn],
  },
  "radiant-kaleidos-inl": {
    summary:
      "Test reactor in DOE's DOME test bed at Idaho National Laboratory, not a commercial plant. Kaleidos reached first criticality on 16 December 2026; power-raising tests and a planned 150-hour full-power run are still ahead.",
    recordNotes:
      "Radiant's Kaleidos Demonstration Unit is a helium-cooled, TRISO-fuelled test reactor in DOE's DOME test bed at Idaho National Laboratory, not a commercial plant. DOE says it reached criticality on 16 December 2026 with its full fuel load. The next steps are operation above 1 MW thermal, then full rated output, then 150 hours of continuous full-power operation without operator intervention; DOE and World Nuclear News give no dates for them. Radiant's earlier target of completing the 150-hour run in the third quarter of 2026 was not met. Sources differ on the rating: this record stores 3.5 MWth, while World Nuclear News gives a design output of 3 MWth and about 1 MWe. DOE conditionally selected Radiant for the first DOME tests on 1 July 2025. Radiant announced DOE approval of its preliminary safety analysis on 9 February 2026 and of its Documented Safety Analysis on 29 October 2026, and said on 4 December 2026 that it had received DOE startup authorization. Those DOE approval documents were not opened. Standard Nuclear fabricated the TRISO fuel in Oak Ridge.",
    sources: [S.kaleidosDoe, S.kaleidosWnn],
  },
  "darlington-bwrx-300": {
    commercialOperation: undefined,
    summary:
      "First of four planned BWRX-300 units at Ontario Power Generation's Darlington site, under construction since April 2026. OPG said in November 2026 that the unit will miss its October 2030 commercial-operation target and C$7.7 billion estimate; a revised cost and schedule are due by mid-2027.",
    sources: [S.darlingtonWnn],
  },
  "patnow-zepak-smr": {
    region: "Greater Poland",
    units: 6,
    capacityMWe: 1800,
    capacityBasis: "nameplate",
    summary:
      "Proposed plant of six BWRX-300 reactors, about 1,800 MW in total, at ZE PAK's Pątnów coal site. PAK BWRX S.A., an SGE subsidiary, applied to Poland's energy minister for a decision-in-principle on 15 December 2026; no decision has been made.",
    recordNotes:
      "PAK BWRX S.A., an SGE subsidiary, applied to Poland's Minister of Energy on 15 December 2026 for a decision-in-principle for six BWRX-300 reactors with a combined capacity of about 1,800 MW at Pątnów. The decision is pending. If granted it would confirm that the project is in the public interest and let the company apply for siting and later construction permits; it is not a construction permit. The six units and 1,800 MW are the applied-for configuration, not a committed one. ZE PAK and SGE signed the shareholders' agreement for the project on 13 October 2026, under which SGE would hold a majority and manage the investment. That agreement sets a PLN 300 million net sale price for the prepared site, reducible by up to PLN 50 million and payable during 2028–2030, and a separate EUR 100 million option for PAK SMR's shares if agreed milestones are met within five years. Neither figure is a reactor construction cost or a recorded payment. This project is distinct from OSGE's Włocławek project and from the separate large-reactor proposal at Pątnów.",
    sources: [S.patnowWnn, S.patnowZg],
  },
  // Site change was already recorded in the text and timeline; the name and site fields still showed the old location.
  "newcleo-veron-lfr-as-30": {
    name: "newcleo LFR-AS-30 near Nogent-sur-Seine",
    shortName: "newcleo LFR-AS-30 near Nogent-sur-Seine",
    region: "Aube",
    site: "Pont-sur-Seine / Marnay-sur-Seine",
  },
  // Summaries that were cut off mid-sentence.
  "moltex-ssrw-lepreau": {
    summary:
      "NB Power selected Moltex's SSR-W in 2018 as a reactor technology it intends to build at Point Lepreau. Nuclea Energy announced in November 2026 that it had acquired the SSR-W design; whether the project continues is not established.",
  },
  "haiyang-integrated-small-reactor": {
    summary:
      "SPIC Nuclear Energy's Haiyang integrated small reactor is a 200 MWt heat-only demonstration at the Haiyang nuclear power plant in Shandong, China. The National Nuclear Safety Administration issued its siting review opinion on 10 September 2024.",
  },
};

const newProjects: Project[] = [
  {
    slug: "beaver-valley-xe-100",
    name: "Vistra, Amazon and X-energy Xe-100 plant at Beaver Valley",
    shortName: "Beaver Valley Xe-100",
    stage: "announced",
    countryCode: "US",
    region: "Pennsylvania",
    site: "Beaver Valley Nuclear Power Plant, Shippingport",
    location: { lat: 40.6233, lng: -80.4306 },
    locationPrecision: "site_area",
    designSlug: "xe-100",
    units: 12,
    capacityMWe: 960,
    capacityBasis: "nameplate",
    capacityScope: "plant",
    thermalMWt: null,
    designClass: "smr",
    purpose: "power",
    applications: ["electricity"],
    companies: [
      { companySlug: "x-energy", role: "vendor" },
      { companySlug: "vistra", role: "project-proposer" },
      { companySlug: "vistra", role: "current-site-owner" },
      { companySlug: "amazon", role: "project-funder" },
      { companySlug: "amazon", role: "prospective-customer-offtaker" },
    ],
    timeline: [],
    summary:
      "Vistra, Amazon and X-energy announced agreements on 21 December 2026 to begin a feasibility determination for a 12-unit, 960 MW Xe-100 plant at Vistra's Beaver Valley nuclear site in Shippingport, Pennsylvania.",
    recordNotes:
      "Vistra, Amazon and X-energy announced commercial agreements on 21 December 2026 to begin a feasibility determination for new reactors at Vistra's Beaver Valley site. Vistra and X-energy would develop the plant under a joint development agreement and Amazon would fund development through an agreement with Vistra. If the project is found feasible, Amazon would sign a long-term agreement to buy the new plant's power. The 12 units and 960 MW are targets, not a committed configuration, and the release does not say whether the figure is gross or net. No operation date, licence application or final investment decision was announced. Amazon's separate 20-year power purchase agreement covers the output of the two existing large reactors at the site, not the proposed plant.",
    featured: false,
    provenance: { sources: [ref(S.beaverVistra), ref(S.beaverWnn)], lastVerified: REVIEW_DATE, confidence: "high", origin: "atlas" },
  } as Project,
];

export const newCompanies: Company[] = [
  {
    slug: "vistra",
    name: "Vistra",
    countryCode: "US",
    roles: ["utility"],
    ownership: "public-listed",
    tickers: ["NYSE: VST"],
    summary:
      "US electricity generator and owner of the Beaver Valley nuclear plant in Pennsylvania, where it is assessing a 12-unit Xe-100 plant with X-energy and Amazon.",
    provenance: { sources: [ref(S.beaverVistra)], lastVerified: REVIEW_DATE, confidence: "medium", origin: "atlas" },
  } as Company,
];

const dev = (slug: string, projectSlug: string, date: string, eventType: string, name: string, summary: string, sources: SourceRecord[]): Development => ({
  slug,
  name,
  projectSlug,
  date: { date, precision: "day", basis: "actual" },
  eventType,
  summary,
  provenance: { sources: sources.map(ref), lastVerified: REVIEW_DATE, confidence: "high", origin: "atlas" },
});

const newDevelopments: Development[] = [
  dev("beaver-valley-agreements-20261221", "beaver-valley-xe-100", "2026-12-21", "contract", "Vistra, Amazon and X-energy agree to study a 12-unit Xe-100 plant at Beaver Valley",
    "The companies announced agreements to begin a feasibility determination for 960 MW of new nuclear capacity in Shippingport, Pennsylvania. Amazon would fund development. No final investment decision or operation date was announced.", [S.beaverVistra, S.beaverWnn]),
  dev("marvel-first-criticality-20261217", "inl-marvel", "2026-12-17", "first_criticality", "MARVEL microreactor reaches zero-power criticality at Idaho National Laboratory",
    "DOE says MARVEL reached zero-power criticality on 17 December 2026, without coolant in the reactor. Further startup tests and commissioning of the cooling and power conversion systems follow.", [S.marvelDoe, S.marvelWnn]),
  dev("kaleidos-first-criticality-20261216", "radiant-kaleidos-inl", "2026-12-16", "first_criticality", "Radiant's Kaleidos microreactor reaches first criticality at DOME",
    "DOE says Kaleidos reached criticality with its full fuel load at Idaho National Laboratory's DOME test bed. Full-power testing, ending in a 150-hour continuous run, has yet to take place.", [S.kaleidosDoe, S.kaleidosWnn]),
  dev("patnow-decision-in-principle-application-20261215", "patnow-zepak-smr", "2026-12-15", "regulatory_step", "PAK BWRX applies for a decision-in-principle for six BWRX-300 reactors at Pątnów",
    "The SGE subsidiary applied to Poland's Minister of Energy for a plant of about 1,800 MW at ZE PAK's coal site. The decision is pending, and it would not be a construction permit.", [S.patnowWnn, S.patnowZg]),
  {
    ...dev("marvel-full-power-target-late-2027", "inl-marvel", "2027", "other", "MARVEL full-power operation planned for late 2027",
      "World Nuclear News reports that full-power operation is planned for late 2027, after the remaining startup tests. A target, not an achieved milestone.", [S.marvelWnn]),
    date: { date: "2027", precision: "year", basis: "target" },
  },
];

/** Targets that have been met, missed or replaced, and no longer describe the future. */
const SUPERSEDED = new Set([
  "marvel-assembly-target-2026", // reactor assembled and critical
  "marvel-criticality-target-2027", // achieved 17 December 2026
  "marvel-full-power-target-2028", // now late 2027
  "radiant-kaleidos-inl-other-2026-3", // Q3 2026 passed
  "longmott-final-se-target", // evaluation completed October 2026
  "clinch-final-se-target-202611-stated-20250725", // evaluation issued June 2026
  "clinch-final-se-target-202606-stated-20260618", // evaluation issued June 2026
  "darlington-grid-target-2029-stated-20231130", // replaced by the 2030 target
  "darlington-grid-target-2030-stated-20251024", // October 2030 operation target withdrawn November 2026
]);

function patch<T extends Project | Design>(r: T, p?: Patch<T>): T {
  if (!p) return r;
  const { sources, ...fields } = p;
  const provenance = sources
    ? { ...r.provenance, sources: [...sources.map(ref), ...r.provenance.sources], lastVerified: REVIEW_DATE }
    : r.provenance;
  return { ...r, ...fields, provenance };
}

export const reviseProjects = (list: Project[]): Project[] => [...list.map((p) => patch(p, projectPatches[p.slug])), ...newProjects];

export const reviseDesigns = (list: Design[]): Design[] =>
  list.map((d) =>
    d.slug === "ssr-w" ? { ...d, summary: d.summary.replace(/ Nuclea Energy Inc\.$/, " Nuclea Energy announced in November 2026 that it had acquired the design from Moltex.") } : d,
  );

export const reviseDevelopments = (list: Development[]): Development[] => [...newDevelopments, ...list.filter((d) => !SUPERSEDED.has(d.slug))];
