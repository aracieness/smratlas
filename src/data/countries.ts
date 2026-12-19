import type { Country } from "@/types/smr";
import { SRC } from "./sources";

const VERIFIED = "2025-11-30";

export const countries: Country[] = [
  {
    code: "CA",
    slug: "canada",
    name: "Canada",
    flag: "🇨🇦",
    region: "North America",
    regulator: { name: "Canadian Nuclear Safety Commission", acronym: "CNSC", url: "https://www.cnsc-ccsn.gc.ca/" },
    policySummary:
      "Federal SMR Roadmap (2018) and SMR Action Plan (2020). Ontario is building the first G7 grid-scale SMR (BWRX-300) at Darlington; Saskatchewan, New Brunswick and Alberta are evaluating follow-on deployments.",
    provenance: { sources: [SRC.cnsc, SRC.wnaSmr], lastVerified: VERIFIED },
  },
  {
    code: "US",
    slug: "united-states",
    name: "United States",
    flag: "🇺🇸",
    region: "North America",
    regulator: { name: "U.S. Nuclear Regulatory Commission", acronym: "NRC", url: "https://www.nrc.gov/" },
    policySummary:
      "DOE Advanced Reactor Demonstration Program co-funds Natrium and Xe-100. The ADVANCE Act (2024) and 2025 executive orders direct faster NRC licensing; several utilities and hyperscalers have announced SMR fleets.",
    provenance: { sources: [SRC.nrcAdvanced, SRC.wnaSmr], lastVerified: VERIFIED },
  },
  {
    code: "CN",
    slug: "china",
    name: "China",
    flag: "🇨🇳",
    region: "Asia",
    regulator: { name: "National Nuclear Safety Administration", acronym: "NNSA", url: "https://nnsa.mee.gov.cn/" },
    policySummary:
      "Operates the HTR-PM high-temperature gas-cooled demonstration plant and is building the ACP100 (Linglong One), the first land-based commercial SMR design to complete an IAEA Generic Reactor Safety Review (2016).",
    provenance: { sources: [SRC.pris, SRC.wnaSmr], lastVerified: VERIFIED },
  },
  {
    code: "GB",
    slug: "united-kingdom",
    name: "United Kingdom",
    flag: "🇬🇧",
    region: "Europe",
    regulator: { name: "Office for Nuclear Regulation", acronym: "ONR", url: "https://www.onr.org.uk/" },
    policySummary:
      "Great British Energy – Nuclear ran the SMR technology competition, selecting Rolls-Royce SMR as preferred bidder in June 2025 and naming Wylfa (Anglesey) as the first SMR site in November 2025.",
    provenance: { sources: [SRC.onr, SRC.wnaSmr], lastVerified: VERIFIED },
  },
  {
    code: "RU",
    slug: "russia",
    name: "Russia",
    flag: "🇷🇺",
    region: "Europe",
    regulator: {
      name: "Federal Environmental, Industrial and Nuclear Supervision Service",
      acronym: "Rostekhnadzor",
      url: "https://www.gosnadzor.ru/",
    },
    policySummary:
      "Operates the world's only floating nuclear power plant (Akademik Lomonosov) and is building the BREST-OD-300 lead-cooled fast reactor at Seversk; RITM-200-based land and floating units are planned for the Arctic.",
    provenance: { sources: [SRC.pris, SRC.wnaSmr], lastVerified: VERIFIED },
  },
  {
    code: "AR",
    slug: "argentina",
    name: "Argentina",
    flag: "🇦🇷",
    region: "South America",
    regulator: { name: "Autoridad Regulatoria Nuclear", acronym: "ARN", url: "https://www.argentina.gob.ar/arn" },
    policySummary:
      "The CNEA-designed CAREM-25 prototype at the Atucha site was among the first SMR construction projects worldwide; work was paused in 2024 amid federal budget cuts.",
    provenance: { sources: [SRC.aris, SRC.wnaSmr], lastVerified: VERIFIED },
  },
];
