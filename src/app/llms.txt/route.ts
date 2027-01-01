export const dynamic = "force-static";

import { DATASET_LAST_UPDATED } from "@/data";
import { COMPARISONS } from "@/data/comparisons";
import { getStats } from "@/lib/data";

const BASE = "https://smratlas.com";

/** Plain-text guide to the site for AI assistants; counts come from the dataset at build time. */
export async function GET() {
  const s = getStats();
  const g = s.byKpiGroup;
  const link = (path: string, title: string, note: string) => `- [${title}](${BASE}${path}): ${note}`;

  const text = [
    "# SMR Atlas",
    "",
    "> Independent tracker of small modular reactor (SMR) projects, designs, companies, licensing and policy worldwide. Records list their sources.",
    "",
    `Last updated: ${DATASET_LAST_UPDATED}. Recorded: ${s.projects} projects in ${s.countries} countries, ${s.designs} designs, ${s.companies} companies.`,
    `Projects by stage: ${g.operating} operating (including test reactors), ${g.commissioning} commissioning, ${g.construction} under construction, ${g.licensing} in licensing, ${g.siting} siting, ${g.announced} announced, ${g.inactive} suspended, cancelled or otherwise inactive.`,
    "",
    "## Main answers",
    link("/what-is-an-smr", "What is an SMR?", "how small modular reactors work, with sources"),
    link("/smr-status", "Which SMRs are operating or under construction?", "current status by stage"),
    link("/smrs-in-2026", "SMRs in 2026", "year in review"),
    link("/reactor-types", "Reactor types", "how the technologies differ"),
    link("/compare-smr-designs", "SMR designs compared", "output, type, vendor and lead project"),
    "",
    "## Head-to-head comparisons",
    ...COMPARISONS.map((c) => link(`/compare-smr-designs/${c.slug}`, `${c.names[0]} vs ${c.names[1]}`, c.answer)),
    "",
    "## Reference",
    link("/projects", "Projects", "every tracked project with stage, location and sources"),
    link("/map", "Map", "projects by location"),
    link("/countries", "Countries", "projects and policy by country"),
    link("/designs", "Designs", "specifications and licensing by design"),
    link("/companies", "Companies", "developers, utilities and suppliers"),
    link("/licensing", "Licensing", "regulatory reviews and decisions"),
    link("/policy", "Policy", "government programmes and laws"),
    link("/updates", "Updates", "dated changes"),
    link("/sources", "Sources", "publications used"),
    "",
  ].join("\n");

  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
