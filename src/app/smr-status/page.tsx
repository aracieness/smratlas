import type { Metadata } from "next";
import Link from "next/link";
import { DATASET_LAST_UPDATED, STAGES } from "@/data";
import type { Project } from "@/types/smr";
import { getCountryByCode, getCountrySummaries, getProjects, getStats } from "@/lib/data";
import { faqLd, inCountry } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProjectTable } from "@/components/ui/shared";

export const metadata: Metadata = {
  title: { absolute: "How Many SMRs Are Operating or Under Construction? · SMR Atlas" },
  description:
    "Which small modular reactors are running today, which are under construction and where: a sourced list with design, capacity and dates, updated from project records.",
  alternates: { canonical: "/smr-status" },
};

const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const place = (p: Project) => {
  const c = getCountryByCode(p.countryCode);
  return c ? inCountry(c) : p.countryCode;
};

export default function SmrStatusPage() {
  const all = getProjects();
  const stats = getStats();
  const group = (g: string) => all.filter((p) => STAGES[p.stage].kpiGroup === g);
  const operating = group("operating");
  // Power plants have a recorded start of commercial operation; the rest are test and demonstration reactors.
  const plants = operating.filter((p) => p.commercialOperation && p.capacityMWe != null);
  const test = operating.filter((p) => !plants.includes(p));
  const commissioning = group("commissioning");
  const construction = group("construction");
  const top = getCountrySummaries().filter((s) => s.projects.length).slice(0, 10);
  const named = (ps: Project[]) => list(ps.map((p) => `${p.name} in ${place(p)}`));
  const buildCountries = [...new Set(construction.map(place))];

  const faq = [
    {
      q: "How many small modular reactors are operating in the world?",
      a: `SMR Atlas records ${plants.length} SMR power plants in commercial operation: ${named(plants)}. Another ${test.length} smaller test and demonstration reactors are recorded as operating.`,
    },
    {
      q: "How many SMRs are under construction?",
      a: `${construction.length} projects are recorded as under construction, in ${list(buildCountries)}. A further ${commissioning.length} are being commissioned, which means they are built or nearly built and in testing.`,
    },
    {
      q: "Which country has the most SMR projects?",
      a: `${inCountry(top[0].country).replace(/^t/, "T")} has the most recorded projects (${top[0].projects.length}), followed by ${list(top.slice(1, 4).map((s) => `${inCountry(s.country)} (${s.projects.length})`))}. Most of these are still at the planning or siting stage.`,
    },
    {
      q: "Why do SMR counts differ between sources?",
      a: "Some lists count reactor designs, some count projects and some count single reactor units. Lists also differ on whether test reactors, microreactors and cancelled projects are included. SMR Atlas counts projects and shows the stage of each one.",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={faqLd(faq)} />
      <PageHeader
        kicker="Status"
        title="How many SMRs are operating or under construction?"
        description={`${plants.length} SMR power plants are in commercial operation, ${commissioning.length} projects are being commissioned and ${construction.length} are under construction, out of ${stats.projects} projects tracked in ${stats.countries} countries.`}
        updated={DATASET_LAST_UPDATED}
      />
      <div className="space-y-12">
        <Block id="plants" title="SMR power plants in operation" text="Plants with a recorded start of commercial operation.">
          <ProjectTable projects={plants} showCountry />
        </Block>
        <Block id="construction" title="SMRs under construction" text="Projects where construction is recorded as started. Some are demonstration reactors that will not sell electricity.">
          <ProjectTable projects={construction} showCountry />
        </Block>
        <Block id="commissioning" title="Being commissioned" text="Built or nearly built reactors that are loading fuel or in testing.">
          <ProjectTable projects={commissioning} showCountry />
        </Block>
        <Block id="test" title="Operating test and demonstration reactors" text="Smaller reactors used for research or to prove a technology.">
          <ProjectTable projects={test} showCountry />
        </Block>
        <Block id="countries" title="Countries with the most SMR projects" text="All recorded projects, including early proposals and cancelled ones.">
          <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {top.map((s) => (
              <li key={s.country.slug}>
                <Link href={`/countries/${s.country.slug}`} className="card flex items-baseline justify-between gap-3 px-4 py-3 text-sm hover:border-brand-teal">
                  <span className="font-medium">{s.country.name}</span>
                  <span className="text-muted tabular-nums">{s.projects.length}</span>
                </Link>
              </li>
            ))}
          </ol>
        </Block>
        <Block id="questions" title="Common questions">
          <dl className="max-w-3xl space-y-6">
            {faq.map((f) => (
              <div key={f.q}>
                <dt className="font-semibold">{f.q}</dt>
                <dd className="mt-1 text-foreground/90">{f.a}</dd>
              </div>
            ))}
          </dl>
        </Block>
        <p className="text-sm">
          <Link href="/projects" className="link">See all {stats.projects} projects</Link>, <Link href="/map" className="link">open the map</Link> or{" "}
          <Link href="/compare-smr-designs" className="link">compare the leading designs</Link>. New: <Link href="/smrs-in-2026" className="link">SMRs in 2026, the year in review</Link>.
        </p>
      </div>
    </div>
  );
}

function Block({ id, title, text, children }: { id: string; title: string; text?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`${id}-h`} id={id} className="scroll-mt-24">
      <h2 id={`${id}-h`} className="text-xl font-semibold tracking-tight">{title}</h2>
      {text && <p className="mt-1 text-sm text-muted">{text}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}
