/**
 * Atlas revisions: hand-checked changes applied on top of the generated dataset.
 *
 * Keep them here, not in ./generated, so a re-import never overwrites them.
 * Every changed fact cites a source opened on the date in its "accessed" field. When a re-import
 * already contains a change, delete its entry.
 */
import type { Company, Design, Development, Programme, Project, SourceRecord, SourceRef } from "@/types/smr";

/** Date of this review; also the site's "Last updated" date. */
export const REVIEW_DATE = "2026-12-30";

const src = (id: string, title: string, url: string, publisher: string, date: string, sourceClass: string, accessed = "2026-12-23"): SourceRecord => ({
  id: `src-atlas-${id}`,
  title,
  url,
  publisher,
  sourceClass,
  accessed,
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
  atuchaWnn: src("wnn-atucha-tender-20261221", "Proposals invited for SMR project in Argentina", "https://www.world-nuclear-news.org/articles/proposals-invited-for-smr-project-in-argentina", "World Nuclear News", "2026-12-21", "reputable_press"),
  atuchaPerfil: src("perfil-atucha-tender-20261219", "New nuclear plant at Atucha: government opens tender for a private reactor (in Spanish)", "https://www.perfil.com/ciencia-y-tecnologia/nueva-central-nuclear-en-atucha-el-gobierno-abre-la-licitacion-para-un-reactor-privado-de-hasta-us-1.200-millones-aYp4l8M9pnxT", "Perfil", "2026-12-19", "reputable_press"),
  texasPower: src("power-texas-nuclear-awards-20261210", "Texas' First Advanced Nuclear Grant Round Draws $1.66B in Demand, Awards Up to $345M", "https://www.powermag.com/texas-first-advanced-nuclear-grant-round-draws-1-66b-in-demand-awards-up-to-345m/", "POWER", "2026-12-10", "reputable_press"),
  texasWnn: src("wnn-texas-nuclear-awards-20261214", "Texas announces recipients of USD345 million nuclear funding", "https://www.world-nuclear-news.org/articles/texas-announces-recipients-of-usd345-million-nuclear-funding", "World Nuclear News", "2026-12-14", "reputable_press"),
  tractWnn: src("wnn-tract-xe-100-20261218", "US data centre developer to evaluate Xe-100 deployment", "https://www.world-nuclear-news.org/articles/us-data-centre-developer-to-evaluate-xe-100-deployment", "World Nuclear News", "2026-12-18", "reputable_press"),
  kazakhWnn: src("wnn-kazakhstan-us-smr-20261216", "Kazakhstan, USA sign SMR agreements", "https://www.world-nuclear-news.org/articles/kazakhstan-usa-sign-smr-agreements", "World Nuclear News", "2026-12-16", "reputable_press"),
  kazakhQaz: src("kazinform-kazatomprom-kairos-20261215", "Kazatomprom signs uranium supply agreement with Kairos Power", "https://qazinform.com/news/kazatomprom-signs-uranium-supply-agreement-with-kairos-power-feb335", "Kazinform", "2026-12-15", "reputable_press"),
  uzatomAns: src("ans-g20-nuclear-agreements-20261218", "G20 provides setting for new nuclear agreements", "https://www.ans.org/news/2026-12-18/article-8678/g20-provides-setting-for-new-nuclear-agreements/", "American Nuclear Society", "2026-12-18", "reputable_press"),
  peabWnn: src("wnn-peab-sealer-20261222", "Peab to help develop SEALER reactor buildings", "https://www.world-nuclear-news.org/articles/peab-to-help-develop-sealer-reactor-buildings", "World Nuclear News", "2026-12-22", "reputable_press"),
  // Opened 25 December 2026.
  rppAns: src("ans-rpp-status-20261223", "Status check: Where are the RPP reactors today?", "https://www.ans.org/news/2026-12-23/article-8696/status-check-where-are-the-rpp-reactors-today/", "American Nuclear Society", "2026-12-23", "reputable_press", "2026-12-25"),
  valarPower: src("power-valar-unrestricted-20261217", "Valar Atomics Secures DOE Clearance for Unrestricted Reactor Operations, Demonstrates Nuclear-Powered AI", "https://www.powermag.com/valar-atomics-secures-doe-clearance-for-unrestricted-reactor-operations-demonstrates-nuclear-powered-ai/", "POWER", "2026-12-17", "reputable_press", "2026-12-25"),
  hermesWnn: src("wnn-kairos-omterra-20261223", "Kairos 'reserves' Omterra turbine production capacity", "https://www.world-nuclear-news.org/articles/kairos-reserves-omterra-turbine-production-capacity", "World Nuclear News", "2026-12-23", "reputable_press", "2026-12-25"),
  nukemWnn: src("wnn-nukem-uzatom-20261222", "Nukem and UzAtom form joint venture", "https://www.world-nuclear-news.org/articles/nukem-and-uzatom-form-joint-venture", "World Nuclear News", "2026-12-22", "reputable_press", "2026-12-25"),
  bwxtWnn: src("wnn-bwxt-triso-20261223", "BWXT to 'nearly quadruple' TRISO capacity at Virginia plant", "https://www.world-nuclear-news.org/articles/bwxt-to-quadruple-triso-capacity-at-virginia-plant", "World Nuclear News", "2026-12-23", "reputable_press", "2026-12-25"),
  okloAns: src("ans-oklo-lightbridge-20261221", "Oklo and Lightbridge expand MOU to cover fuel recycling, testing", "https://www.ans.org/news/2026-12-21/article-8680/oklo-and-lightbridge-expand-mou-to-cover-fuel-recycling-testing/", "American Nuclear Society", "2026-12-21", "reputable_press", "2026-12-25"),
  // Opened 30 December 2026.
  halmaheraWnn: src("wnn-indonesia-fpu-assessment-20261230", "Indonesia gives positive preliminary assessment of floating power plant design", "https://www.world-nuclear-news.org/articles/indonesia-positive-preliminary-assessment-of-floating-power-plant-design", "World Nuclear News", "2026-12-30", "reputable_press", "2026-12-30"),
  xuweiWnn: src("wnn-xuwei-phase-1-20261230", "Construction of innovative Chinese nuclear project fully under way", "https://www.world-nuclear-news.org/articles/construction-of-innovative-chinese-nuclear-project-fully-under-way", "World Nuclear News", "2026-12-30", "reputable_press", "2026-12-30"),
  kronosNano: src("nano-kronos-schedule-20261223", "U.S. Nuclear Regulatory Commission Accelerates Safety Review Schedule for University of Illinois Urbana-Champaign's Construction Permit Application for NANO Nuclear's KRONOS MMR", "https://www.stocktitan.net/news/NNE/u-s-nuclear-regulatory-commission-accelerates-safety-review-schedule-931a5jg6acy2.html", "NANO Nuclear Energy / StockTitan", "2026-12-23", "company_primary", "2026-12-30"),
  precursorNei: src("nei-newcleo-precursor-20261221", "Newcleo launches lead-cooled reactor prototype", "https://www.neimagazine.com/news/newcleo-launches-lead-cooled-reactor-prototype/", "Nuclear Engineering International", "2026-12-21", "reputable_press", "2026-12-30"),
  exodysNei: src("nei-newcleo-exodys-20261224", "Newcleo explores recycled fuel", "https://www.neimagazine.com/news/newcleo-explores-recycled-fuel/", "Nuclear Engineering International", "2026-12-24", "reputable_press", "2026-12-30"),
};
export const revisionSources: SourceRecord[] = Object.values(S);

const ref = ({ date, ...s }: SourceRecord): SourceRef => ({ ...s, date: date?.date });

/** A record is as fresh as the newest source behind its change. */
const checkedOn = (sources: SourceRecord[]) => sources.map((s) => s.accessed ?? "2026-12-23").sort().at(-1)!;

type Patch<T> = Partial<Omit<T, "slug" | "provenance">> & { sources?: SourceRecord[]; /** Added to the end of the existing notes. */ addNotes?: string };

const projectPatches: Record<string, Patch<Project>> = {
  "rosatom-north-halmahera-floating": {
    summary:
      "Rosatom plans two FPU-100 floating power units, 200 MW combined, to supply northern Halmahera in Indonesia under an October 2026 agreement with PT Pembangkit Listrik Nuklir. Indonesia's regulator BAPETEN has given a positive preliminary opinion on the design; no licence has been issued.",
    addNotes:
      "World Nuclear News reported on 30 December 2026 that Indonesia's regulator BAPETEN completed a preliminary consultative review of the RITM reactor technology and the FPU-100 design. BAPETEN found the design generally compatible with its reactor design safety rules, and said the review is neither an approval nor a guarantee of a licence. Further consultations, including site-specific information for Halmahera, are planned.",
    sources: [S.halmaheraWnn],
  },
  "university-of-illinois-kronos": {
    summary:
      "One research reactor proposed for the University of Illinois campus in Champaign, using NANO Nuclear KRONOS MMR technology. NANO says the NRC finished its draft safety evaluation in December 2026 and now targets the final one for May 2027. No construction permit has been issued.",
    recordNotes:
      "One research reactor proposed for the University of Illinois campus in Champaign, using NANO Nuclear KRONOS MMR technology. The NRC application page, last reviewed 14 September 2026, states a power level of 45 MWth, TRISO fuel in a ceramic matrix, and inert helium as the primary coolant, with a molten-salt thermal energy storage system. The university filed the construction permit application by letter dated 27 March 2026 (tendered 31 March); the NRC docketed it on 18 May 2026 as Docket No. 50-618 and issued a review schedule on 16 June 2026. The university says it is applying for a licence to construct and operate the reactor, so it is recorded as the intended operator; NANO's December 2025 release says the university would assume ownership only after construction, licensing and operation, and that ownership timing stays a company statement. NANO's release of 23 December 2026 reports an NRC status letter: the draft safety evaluation was completed in December 2026 instead of February 2027, the final safety evaluation target moved from September to May 2027, the draft environmental document moved from February to March 2027, and the final environmental review stays at May 2027. The NRC page could not be opened to confirm these dates. They are targets, not decisions. No MWe is stated, and no construction permit has been issued.",
    sources: [S.kronosNano],
  },
  "xuwei-htgr-unit3": {
    addNotes:
      "World Nuclear News reported on 30 December 2026 that first concrete was poured for Unit 2, a large Hualong One, on 27 December, so all three Phase I units are now under construction.",
    sources: [S.xuweiWnn],
  },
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
  "atucha-new-smr": {
    summary:
      "Proposed private SMR beside Argentina's Atucha nuclear plant. Meitner Energy proposed one INVAP-designed ACR-300 (about 300 MWe); in December 2026 Nucleoeléctrica Argentina launched a competitive tender for a 200–400 MWe reactor. No developer has been selected.",
    addNotes:
      "In December 2026 Nucleoeléctrica's board approved the tender for an SMR of 200 to 400 MWe on its land beside Atucha, with a 70-year surface right. Meitner Energy may match the best offer if its own is within 10% of it, and a bid-improvement round applies to gaps of 10% to 15%. The bid deadline had not been published when this record was checked. The winner would still need nuclear, environmental and safety licences, and the winning design may differ from the ACR-300 recorded here.",
    sources: [S.atuchaWnn, S.atuchaPerfil],
  },
  "long-mott-xe-100": {
    summary:
      "Four Xe-100 modules planned to supply electricity and industrial steam at Dow's Seadrift site in Texas. The NRC issued the construction permit on 9 November 2026; Dow has not yet committed to build.",
    addNotes:
      "On 9 December 2026 Texas selected Dow for a grant of up to $116 million for Long Mott from its Advanced Nuclear Development Fund. It reimburses qualifying costs under a grant agreement and is not an investment decision. POWER reports that Dow has not committed to build and expects a preliminary investment decision in 2027.",
    sources: [S.texasPower, S.texasWnn],
  },
  "blue-energy-port-of-victoria": {
    addNotes:
      "On 9 December 2026 Texas selected Blue Energy for a grant of up to $110 million for this project from its Advanced Nuclear Development Fund. It reimburses qualifying costs under a grant agreement and is not a permit or an investment decision.",
    sources: [S.texasPower, S.texasWnn],
  },
  "nuscale-doicesti": {
    summary:
      "Six-module, 462 MWe plant planned by RoPower Nuclear at a former coal site in Romania. On 9 December 2026 Nuclearelectrica said NuScale had not met essential conditions and that it would compare other US SMR designs; no replacement has been chosen.",
  },
  "valar-ward-250": {
    summary:
      "Helium-cooled research reactor at the Utah San Rafael Energy Lab in Emery County. It went critical on 18 June 2026 and produced its first electricity on 1 July. In December DOE cleared it to operate without restriction within its approved safety basis.",
    addNotes:
      "On 17 December 2026 Valar said DOE had authorised Ward 250 to operate without restriction within its approved safety basis, after its power tests. POWER reports that the published safety agreement caps continuous output at 100 kW thermal, with up to 250 kW for one hour, and that Valar has not said which limits the new authorisation lifts. It is a DOE authorisation for a research reactor, not an NRC commercial operating licence.",
    sources: [S.valarPower, S.rppAns],
  },
  "antares-mark-0-inl": {
    summary:
      "Zero-power test reactor at Idaho National Laboratory, first critical on 4 June 2026. Its test campaign has finished: the reactor was defuelled in October and November and its vessel shipped to Antares in California.",
    addNotes:
      "The American Nuclear Society reported on 23 December 2026 that the low-power test campaign ended in mid-August, that Mark-0 was then defuelled and taken apart, and that Antares is rebuilding it as a non-nuclear test stand. The company's next reactor is Mark-1.",
    sources: [S.rppAns],
  },
  "aalo-x-inl": {
    addNotes:
      "The American Nuclear Society reported on 23 December 2026 that Aalo's Critical Test Reactor, which went critical on 4 July, is shut down in a temporary layup with its fuel in place. It describes Aalo-X as a separate powered demonstration reactor, and says start-ups of Aalo-X and a non-nuclear test loop are planned for 2027 and 2028.",
    sources: [S.rppAns],
  },
  "deployable-energy-unity-inl": {
    addNotes:
      "The American Nuclear Society reported on 23 December 2026 that Unity is next in line for testing in INL's DOME facility. It is not clear whether that will be the same unit that went critical in June.",
    sources: [S.rppAns],
  },
  "kairos-hermes-2": {
    summary:
      "Kairos Power's demonstration plant at Oak Ridge, Tennessee, under construction since April 2026. It is planned to supply up to 50 MW to the TVA grid under Kairos's agreement with Google.",
    addNotes:
      "In December 2026 Kairos reserved manufacturing slots at Omterra, formerly Siemens Energy, for the plant's steam turbine and generator. Omterra can start early engineering while the two companies negotiate a final supply agreement.",
    sources: [S.hermesWnn],
  },
  "last-energy-caldwell": {
    addNotes: "On 9 December 2026 Texas selected Last Energy for a grant of up to $7.9 million for pre-construction work at this site, paid as reimbursement under a grant agreement.",
    sources: [S.texasPower, S.texasWnn],
  },
  "anpi-jbsa-antares": {
    addNotes: "On 9 December 2026 Texas selected Antares for a grant of up to $7.9 million for this deployment, paid as reimbursement under a grant agreement.",
    sources: [S.texasPower, S.texasWnn],
  },
  // Site change was already recorded in the text and timeline; the name and site fields still showed the old location.
  "newcleo-veron-lfr-as-30": {
    name: "newcleo LFR-AS-30 near Nogent-sur-Seine",
    shortName: "newcleo LFR-AS-30 near Nogent-sur-Seine",
    region: "Aube",
    site: "Pont-sur-Seine / Marnay-sur-Seine",
    addNotes:
      "Nuclear Engineering International reported on 21 December 2026 that newcleo targets first criticality in 2032, later than its earlier 2030 target, and does not expect to file its construction permit application before the end of 2027. The magazine considers the 2032 date unlikely to be met.",
    sources: [S.precursorNei, S.exodysNei],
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
    provenance: { sources: [ref(S.beaverVistra), ref(S.beaverWnn)], lastVerified: "2026-12-23", confidence: "high", origin: "atlas" },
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
    provenance: { sources: [ref(S.beaverVistra)], lastVerified: "2026-12-23", confidence: "medium", origin: "atlas" },
  } as Company,
];

const dev = (slug: string, projectSlug: string, date: string, eventType: string, name: string, summary: string, sources: SourceRecord[]): Development => ({
  slug,
  name,
  projectSlug,
  date: { date, precision: "day", basis: "actual" },
  eventType,
  summary,
  provenance: { sources: sources.map(ref), lastVerified: checkedOn(sources), confidence: "high", origin: "atlas" },
});

const newDevelopments: Development[] = [
  dev("halmahera-bapeten-preliminary-review-20261230", "rosatom-north-halmahera-floating", "2026-12-30", "regulatory_step", "Indonesia's regulator gives a positive preliminary opinion on Rosatom's floating plant design",
    "BAPETEN found the FPU-100 design generally compatible with its safety rules. It said the review is neither an approval nor a guarantee of a licence. The date is that of the report.", [S.halmaheraWnn]),
  {
    ...dev("uiuc-kronos-draft-se-202612", "university-of-illinois-kronos", "2026-12", "regulatory_step", "NANO Nuclear says the NRC has completed its draft KRONOS safety evaluation",
      "The company says the draft was finished about two months early. It is not a final safety finding or a construction permit decision.", [S.kronosNano]),
    date: { date: "2026-12", precision: "month", basis: "actual" },
  },
  {
    ...dev("uiuc-kronos-draft-env-target-202703", "university-of-illinois-kronos", "2027-03", "regulatory_step", "NRC target for a draft KRONOS environmental document",
      "Schedule target reported by NANO Nuclear, one month later than before. Not a completed decision.", [S.kronosNano]),
    date: { date: "2027-03", precision: "month", basis: "target" },
  },
  {
    ...dev("uiuc-kronos-final-se-target-202705", "university-of-illinois-kronos", "2027-05", "regulatory_step", "NRC target for a final KRONOS safety evaluation",
      "Schedule target reported by NANO Nuclear, four months earlier than before. Not a completed decision.", [S.kronosNano]),
    date: { date: "2027-05", precision: "month", basis: "target" },
  },
  {
    ...dev("newcleo-lfr-as-30-criticality-target-2032", "newcleo-veron-lfr-as-30", "2032", "first_criticality", "newcleo target: LFR-AS-30 first criticality in 2032",
      "The earlier target was 2030. Nuclear Engineering International considers 2032 unlikely to be met. A target, not an achieved milestone.", [S.precursorNei, S.exodysNei]),
    date: { date: "2032", precision: "year", basis: "target" },
  },
  {
    ...dev("jizzakh-nukem-uzatom-jv-202612", "ritm-200n-jizzakh", "2026-12", "announcement", "Nukem and UzAtom form an engineering joint venture",
      "Uz-Nukem Engineering will act as owner's engineer for Uzbekistan's integrated nuclear power plant.", [S.nukemWnn]),
    date: { date: "2026-12", precision: "month", basis: "actual" },
  },
  dev("ward-250-unrestricted-operations-20261217", "valar-ward-250", "2026-12-17", "regulatory_step", "Valar says DOE has cleared Ward 250 for unrestricted operation",
    "The authorisation applies within the research reactor's approved safety basis and follows its power tests. Valar has not said which limits it lifts. It is not an NRC commercial operating licence.", [S.valarPower, S.rppAns]),
  {
    ...dev("hermes-2-turbine-reservation-202612", "kairos-hermes-2", "2026-12", "contract", "Kairos Power reserves turbine production capacity for Hermes 2",
      "Kairos signed a slot reservation agreement with Omterra, formerly Siemens Energy, for a steam turbine and generator. A final supply agreement is still being negotiated.", [S.hermesWnn]),
    date: { date: "2026-12", precision: "month", basis: "actual" },
  },
  dev("beaver-valley-agreements-20261221", "beaver-valley-xe-100", "2026-12-21", "contract", "Vistra, Amazon and X-energy agree to study a 12-unit Xe-100 plant at Beaver Valley",
    "The companies announced agreements to begin a feasibility determination for 960 MW of new nuclear capacity in Shippingport, Pennsylvania. Amazon would fund development. No final investment decision or operation date was announced.", [S.beaverVistra, S.beaverWnn]),
  dev("marvel-first-criticality-20261217", "inl-marvel", "2026-12-17", "first_criticality", "MARVEL microreactor reaches zero-power criticality at Idaho National Laboratory",
    "DOE says MARVEL reached zero-power criticality on 17 December 2026, without coolant in the reactor. Further startup tests and commissioning of the cooling and power conversion systems follow.", [S.marvelDoe, S.marvelWnn]),
  dev("kaleidos-first-criticality-20261216", "radiant-kaleidos-inl", "2026-12-16", "first_criticality", "Radiant's Kaleidos microreactor reaches first criticality at DOME",
    "DOE says Kaleidos reached criticality with its full fuel load at Idaho National Laboratory's DOME test bed. Full-power testing, ending in a 150-hour continuous run, has yet to take place.", [S.kaleidosDoe, S.kaleidosWnn]),
  dev("patnow-decision-in-principle-application-20261215", "patnow-zepak-smr", "2026-12-15", "regulatory_step", "PAK BWRX applies for a decision-in-principle for six BWRX-300 reactors at Pątnów",
    "The SGE subsidiary applied to Poland's Minister of Energy for a plant of about 1,800 MW at ZE PAK's coal site. The decision is pending, and it would not be a construction permit.", [S.patnowWnn, S.patnowZg]),
  dev("long-mott-texas-grant-20261209", "long-mott-xe-100", "2026-12-09", "contract", "Texas selects Dow's Long Mott project for a grant of up to $116 million",
    "The award from the Texas Advanced Nuclear Development Fund supports the four-unit Xe-100 plant at Seadrift. It reimburses qualifying costs under a grant agreement; it is not a permit or an investment decision.", [S.texasPower, S.texasWnn]),
  dev("blue-energy-texas-grant-20261209", "blue-energy-port-of-victoria", "2026-12-09", "contract", "Texas selects Blue Energy's Port of Victoria project for a grant of up to $110 million",
    "The award from the Texas Advanced Nuclear Development Fund supports the planned BWRX-300 plant. It reimburses qualifying costs under a grant agreement; it is not a permit or an investment decision.", [S.texasPower, S.texasWnn]),
  dev("last-energy-caldwell-texas-grant-20261209", "last-energy-caldwell", "2026-12-09", "contract", "Texas selects Last Energy's Caldwell County project for a grant of up to $7.9 million",
    "The award from the Texas Advanced Nuclear Development Fund supports pre-construction work for the PWR-20. It reimburses qualifying costs under a grant agreement; it is not a permit or an investment decision.", [S.texasPower, S.texasWnn]),
  dev("antares-jbsa-texas-grant-20261209", "anpi-jbsa-antares", "2026-12-09", "contract", "Texas selects Antares' Joint Base San Antonio project for a grant of up to $7.9 million",
    "The award from the Texas Advanced Nuclear Development Fund supports the planned microreactor deployment. It reimburses qualifying costs under a grant agreement; it is not a permit or an investment decision.", [S.texasPower, S.texasWnn]),
  {
    ...dev("atucha-tender-launched-202612", "atucha-new-smr", "2026-12", "announcement", "Nucleoeléctrica Argentina launches a tender for an SMR beside Atucha",
      "The tender covers a privately financed reactor of 200 to 400 MWe. Meitner Energy, which proposed an ACR-300 for the site, may match the best offer in some cases. No bid deadline had been published and no developer has been selected.", [S.atuchaWnn, S.atuchaPerfil]),
    date: { date: "2026-12", precision: "month", basis: "actual" },
  },
  {
    ...dev("marvel-full-power-target-late-2027", "inl-marvel", "2027", "other", "MARVEL full-power operation planned for late 2027",
      "World Nuclear News reports that full-power operation is planned for late 2027, after the remaining startup tests. A target, not an achieved milestone.", [S.marvelWnn]),
    date: { date: "2027", precision: "year", basis: "target" },
  },
];

const programme = (p: Omit<Programme, "provenance">, sources: SourceRecord[]): Programme => ({
  ...p,
  provenance: { sources: sources.map(ref), lastVerified: checkedOn(sources), confidence: "medium", origin: "atlas" },
});

const newProgrammes: Programme[] = [
  programme({
    slug: "it-newcleo-precursor-brasimone-2026",
    name: "newcleo PRECURSOR non-nuclear test facility at ENEA Brasimone",
    programmeType: "research_programme",
    countryCodes: ["IT"],
    participants: [{ companySlug: "newcleo", role: "vendor" }],
    designSlugs: ["lfr-as-30", "lfr-as-200"],
    projectSlugs: [],
    announced: { date: "2026-12", precision: "month", basis: "actual" },
    status: "active",
    scale: "10 MW thermal, electrically heated",
    summary:
      "newcleo has launched PRECURSOR, a full-scale test facility for its lead-cooled reactors at ENEA's Brasimone centre in Italy. It uses electric heaters instead of nuclear fuel and holds about 100 tonnes of molten lead. First test campaigns are expected in early 2027 and full power in autumn 2027.",
  }, [S.precursorNei]),
  programme({
    slug: "us-newcleo-exodys-recycled-fuel-2026",
    name: "newcleo and Exodys evaluation of recycled fuel material",
    programmeType: "fuel_supply",
    countryCodes: ["US"],
    participants: [{ companySlug: "newcleo", role: "vendor" }],
    designSlugs: [],
    projectSlugs: [],
    announced: { date: "2026-12", precision: "month", basis: "actual" },
    status: "active",
    summary:
      "newcleo and Exodys will test whether recycled uranium and transuranic material from Exodys's process suits newcleo's planned US mixed-oxide fuel plant, and make a first commercial assessment. No binding supply commitment, volume or price was disclosed.",
  }, [S.exodysNei]),
  programme({
    slug: "us-tract-x-energy-xe-100-western-us",
    name: "Tract and X-energy agreements to explore Xe-100 plants in the western United States",
    programmeType: "feasibility_or_siting_study",
    countryCodes: ["US"],
    participants: [{ companySlug: "x-energy", role: "vendor" }],
    designSlugs: ["xe-100"],
    projectSlugs: [],
    announced: { date: "2026-12-16", precision: "day", basis: "actual" },
    status: "active",
    scale: "Up to 24 units, 1,920 MWe",
    summary:
      "Data-centre campus developer Tract and X-energy signed binding preliminary development agreements to explore up to two 12-unit Xe-100 plants of up to 960 MWe each in the western United States. No site has been named and no investment decision has been made.",
  }, [S.tractWnn]),
  programme({
    slug: "us-texas-advanced-nuclear-development-fund-round-1",
    name: "Texas Advanced Nuclear Development Fund: first grant round",
    programmeType: "selection_or_award",
    countryCodes: ["US"],
    participants: [
      { companySlug: "dow", role: "host-or-customer" },
      { companySlug: "blue-energy", role: "other" },
      ...["last-energy", "antares-nuclear", "aalo-atomics", "deployable-energy", "terrestrial-energy"].map((companySlug) => ({ companySlug, role: "vendor" })),
    ],
    designSlugs: [],
    projectSlugs: ["long-mott-xe-100", "blue-energy-port-of-victoria", "last-energy-caldwell", "anpi-jbsa-antares"],
    announced: { date: "2026-12-09", precision: "day", basis: "actual" },
    status: "active",
    scale: "Up to $345 million for 14 projects",
    summary:
      "Texas selected 14 projects for grants of up to $345 million. The largest go to Dow's Long Mott (up to $116 million) and Blue Energy's Port of Victoria project (up to $110 million); Fermi America's large-reactor campus was selected for $50 million. Aalo, Antares, Deployable Energy, Last Energy and Terrestrial Energy were each selected for up to $7.9 million. The state's list places Deployable Energy's project at the Port of Corpus Christi. Grants reimburse qualifying costs under individual grant agreements.",
  }, [S.texasPower, S.texasWnn]),
  programme({
    slug: "kz-us-smr-cooperation-memorandum-2026",
    name: "Kazakhstan–United States memorandum on small modular reactors",
    programmeType: "cooperation_mou",
    countryCodes: ["KZ", "US"],
    participants: [],
    designSlugs: [],
    projectSlugs: [],
    announced: { date: "2026-12", precision: "month", basis: "actual" },
    status: "active",
    summary:
      "Kazakhstan's Atomic Energy Agency and the US State Department signed a memorandum on studying US SMR technologies and their economic feasibility for Kazakhstan, with joint research and internships. An earlier feasibility study looked at the BWRX-300, SMR-300 and NuScale designs. No design or site has been chosen.",
  }, [S.kazakhWnn]),
  programme({
    slug: "kz-us-kazatomprom-kairos-uranium-supply-2026",
    name: "Kazatomprom and Kairos Power uranium supply agreement",
    programmeType: "customer_agreement",
    countryCodes: ["KZ", "US"],
    participants: [{ companySlug: "kairos-power", role: "vendor" }],
    designSlugs: ["kp-fhr"],
    projectSlugs: [],
    announced: { date: "2026-12", precision: "month", basis: "actual" },
    status: "active",
    summary:
      "Kazatomprom agreed to supply natural uranium to Kairos Power for several years. Kairos says it covers fuel for its first 500 MW of reactors through 2037. Volumes and price are not recorded here.",
  }, [S.kazakhWnn, S.kazakhQaz]),
  programme({
    slug: "uz-holtec-uzatom-smr-300-site-assessment-2026",
    name: "Holtec and Uzatom cooperation agreement on SMR-300 sites in Uzbekistan",
    programmeType: "feasibility_or_siting_study",
    countryCodes: ["UZ", "US"],
    participants: [{ companySlug: "holtec-international", role: "vendor" }],
    designSlugs: ["smr-300"],
    projectSlugs: [],
    announced: { date: "2026-12", precision: "month", basis: "actual" },
    status: "active",
    scale: "Two units, about 680 MW",
    summary:
      "Holtec and Uzatom signed a technical cooperation agreement to assess sites in Uzbekistan for two SMR-300 reactors, about 680 MW in total. It is an assessment, not an order, and is separate from the Russian-designed RITM-200N plant in Jizzakh.",
  }, [S.uzatomAns]),
  programme({
    slug: "se-blykalla-peab-sealer-buildings-2026",
    name: "Blykalla and Peab memorandum on SEALER reactor buildings",
    programmeType: "cooperation_mou",
    countryCodes: ["SE"],
    participants: [{ companySlug: "blykalla", role: "vendor" }],
    designSlugs: ["sealer"],
    projectSlugs: [],
    announced: { date: "2026-12", precision: "month", basis: "actual" },
    status: "active",
    summary:
      "Blykalla and construction company Peab signed a 10-year memorandum to develop the civil design of SEALER reactor buildings and to look into Peab becoming the building contractor. It names no site, and binding agreements are still to be negotiated.",
  }, [S.peabWnn]),
  programme({
    slug: "us-bwxt-lynchburg-triso-expansion-2026",
    name: "BWXT expansion of TRISO fuel production in Lynchburg, Virginia",
    programmeType: "fuel_supply",
    countryCodes: ["US"],
    participants: [{ companySlug: "bwx-technologies", role: "vendor" }],
    designSlugs: [],
    projectSlugs: [],
    announced: { date: "2026-12", precision: "month", basis: "actual" },
    status: "active",
    summary:
      "BWX Technologies is adding coating furnaces and other equipment in Lynchburg to nearly quadruple its capacity to make TRISO fuel, which several microreactor and SMR designs need. The company has made TRISO fuel for Project Pele and Antares.",
  }, [S.bwxtWnn]),
  programme({
    slug: "us-oklo-lightbridge-fuel-mou-2026",
    name: "Oklo and Lightbridge memorandum on fuel recycling and testing",
    programmeType: "cooperation_mou",
    countryCodes: ["US"],
    participants: [{ companySlug: "oklo-inc", role: "vendor" }],
    designSlugs: [],
    projectSlugs: [],
    announced: { date: "2026-12-17", precision: "day", basis: "actual" },
    status: "active",
    summary:
      "The companies widened their January 2025 memorandum. They will look at using uranium from Oklo's planned recycling plant in Lightbridge fuel, testing that fuel in Oklo's Groves-1 reactor in Texas, and sharing fuel facilities in Idaho. The framework runs to the end of 2029.",
  }, [S.okloAns]),
];

export const reviseProgrammes = (list: Programme[]): Programme[] => [...newProgrammes, ...list];

/** Targets that have been met, missed or replaced, and no longer describe the future. */
const SUPERSEDED = new Set([
  "uiuc-kronos-draft-se-target", // completed December 2026
  "uiuc-kronos-final-se-target", // moved from September to May 2027
  "uiuc-kronos-draft-ea-target", // moved from February to March 2027
  "xuwei-htgr-unit3-first-concrete-2026", // achieved 6 November 2026
  "marvel-assembly-target-2026", // reactor assembled and critical
  "marvel-criticality-target-2027", // achieved 17 December 2026
  "marvel-full-power-target-2028", // now late 2027
  "radiant-kaleidos-inl-other-2026-3", // Q3 2026 passed
  "pioneer-draft-eis-target-20261031", // NRC now lists the date as to be determined
  "pioneer-final-eis-target-20270331", // NRC now lists the date as to be determined
  "pioneer-advanced-ser-target-20270131", // replaced by the March 2027 target
  "longmott-final-se-target", // evaluation completed October 2026
  "clinch-final-se-target-202611-stated-20250725", // evaluation issued June 2026
  "clinch-final-se-target-202606-stated-20260618", // evaluation issued June 2026
  "darlington-grid-target-2029-stated-20231130", // replaced by the 2030 target
  "darlington-grid-target-2030-stated-20251024", // October 2030 operation target withdrawn November 2026
]);

function patch<T extends Project>(r: T, p?: Patch<T>): T {
  if (!p) return r;
  const { sources, addNotes, ...fields } = p;
  const provenance = sources
    ? { ...r.provenance, sources: [...sources.map(ref), ...r.provenance.sources], lastVerified: checkedOn(sources) }
    : r.provenance;
  const notes = addNotes ? { recordNotes: `${(r as Project).recordNotes ?? r.summary} ${addNotes}` } : {};
  return { ...r, ...fields, ...notes, provenance };
}

export const reviseProjects = (list: Project[]): Project[] => [...list.map((p) => patch(p, projectPatches[p.slug])), ...newProjects];

export const reviseDesigns = (list: Design[]): Design[] =>
  list.map((d) =>
    d.slug === "ssr-w" ? { ...d, summary: d.summary.replace(/ Nuclea Energy Inc\.$/, " Nuclea Energy announced in November 2026 that it had acquired the design from Moltex.") } : d,
  );

export const reviseDevelopments = (list: Development[]): Development[] => [...newDevelopments, ...list.filter((d) => !SUPERSEDED.has(d.slug))];
