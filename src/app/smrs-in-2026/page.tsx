import type { Metadata } from "next";
import Link from "next/link";
import { getDevelopments, getProjects } from "@/lib/data";
import { breadcrumbLd, faqLd } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";

const PATH = "/smrs-in-2026";
const TITLE = "Small Modular Reactors in 2026: Year in Review";
const DESCRIPTION =
  "What happened to small modular reactors in 2026: seven US test reactors reached criticality, the NRC issued three construction permits, and what to watch in 2027.";
const PUBLISHED = "2026-12-31";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
};

/** Project counts on 31 December 2026. Fixed on purpose: the live counts are on /smr-status. */
const SNAPSHOT = [
  ["Announced", 96],
  ["Siting", 65],
  ["Licensing", 19],
  ["Under construction", 12],
  ["Commissioning", 6],
  ["Operating", 6],
  ["Suspended or deferred", 8],
  ["Cancelled", 11],
] as const;
const TOTAL = SNAPSHOT.reduce((n, [, c]) => n + c, 0);

type Source = { publisher: string; url: string };
type Item = { when: string; title: string; text: string; project?: string; /** Development that supplies the source. */ dev?: string; source?: Source };

const CRITICALITY: Item[] = [
  { when: "4 June", title: "Antares Mark-0", text: "Zero-power test at Idaho National Laboratory.", project: "antares-mark-0-inl", dev: "mark0-criticality" },
  { when: "18 June", title: "Valar Atomics Ward 250", text: "Utah San Rafael Energy Lab. It went on to reach 100 kW thermal and generate electricity in early July.", project: "valar-ward-250", dev: "ward250-criticality" },
  { when: "30 June", title: "Deployable Energy Unity", text: "Criticality demonstration at Idaho National Laboratory.", project: "deployable-energy-unity-inl", dev: "unity-criticality" },
  { when: "4 July", title: "Aalo-X", text: "Zero-power test at Idaho National Laboratory.", project: "aalo-x-inl", dev: "aalo-x-criticality" },
  { when: "5 August", title: "Oklo Groves", text: "Isotope test reactor in Texas.", source: { publisher: "American Nuclear Society", url: "https://www.ans.org/news/2026-12-23/article-8696/status-check-where-are-the-rpp-reactors-today/" } },
  { when: "16 December", title: "Radiant Kaleidos", text: "DOME test bed at Idaho National Laboratory. Full-power tests are still ahead.", project: "radiant-kaleidos-inl", dev: "kaleidos-first-criticality-20261216" },
  { when: "17 December", title: "MARVEL", text: "The Department of Energy's own microreactor, tested without coolant for now.", project: "inl-marvel", dev: "marvel-first-criticality-20261217" },
];

const PERMITS: Item[] = [
  { when: "9 March", title: "Kemmerer Unit 1, Wyoming", text: "TerraPower's Natrium reactor.", project: "kemmerer-natrium", dev: "natrium-cp" },
  { when: "28 September", title: "Clinch River Unit 1, Tennessee", text: "A BWRX-300 planned by the Tennessee Valley Authority.", project: "clinch-river-bwrx-300", dev: "clinch-cp-20260929" },
  { when: "9 November", title: "Long Mott, Texas", text: "Four Xe-100 reactors at Dow's Seadrift site. Dow has not yet committed to build.", project: "long-mott-xe-100", dev: "longmott-cp-issued-20261109" },
];

const CONSTRUCTION: Item[] = [
  { when: "22 April", title: "Darlington, Canada", text: "The IAEA records the construction start of the first BWRX-300 on this date.", project: "darlington-bwrx-300", dev: "darlington-physical-start-20260422" },
  { when: "23 April", title: "Kemmerer, United States", text: "TerraPower announced the official start of construction.", project: "kemmerer-natrium", dev: "natrium-official-construction-start-2026-04-23" },
  { when: "4 June", title: "Jizzakh, Uzbekistan", text: "First concrete for the first RITM-200N unit, as reported by Uzatom.", project: "ritm-200n-jizzakh", dev: "ritm-jizzakh-other-2026-06" },
  { when: "6 November", title: "Xuwei Unit 3, China", text: "First concrete for a 660 MW high-temperature gas-cooled plant that will also supply steam.", project: "xuwei-htgr-unit3", dev: "xuwei-u3-first-concrete-20261106" },
];

const SETBACKS: Item[] = [
  { when: "November", title: "Darlington's schedule and budget slipped", text: "Ontario Power Generation said the first unit will miss its October 2030 target and its C$7.7 billion estimate. New figures are due by mid-2027.", project: "darlington-bwrx-300", source: { publisher: "World Nuclear News", url: "https://www.world-nuclear-news.org/articles/opg-to-revise-timeline-and-cost-of-first-smr-unit" } },
  { when: "9 December", title: "Romania began looking beyond NuScale", text: "Nuclearelectrica said NuScale had not met essential conditions for the Doicești plant and that it would compare other US designs. NuScale disputes this and says it is still ready to go ahead on commercially viable terms.", project: "nuscale-doicesti", dev: "doicesti-snn-status-report-20261209" },
];

const WATCH: Item[] = [
  { when: "February–March", title: "Belews Creek", text: "The NRC aims to finish its safety and environmental reviews of Duke Energy's early site permit.", project: "belews-creek", dev: "belews-creek-other-2026-09-29" },
  { when: "March", title: "Pioneer 1 and 2 at Palisades", text: "NRC target for the final safety evaluation of Holtec's SMR-300 application.", project: "holtec-smr-300-palisades", dev: "pioneer-final-ser-target-20270331" },
  { when: "May", title: "KRONOS at the University of Illinois", text: "Target for the final safety evaluation, as reported by NANO Nuclear.", project: "university-of-illinois-kronos", dev: "uiuc-kronos-final-se-target-202705" },
  { when: "By mid-year", title: "Darlington", text: "Ontario Power Generation's revised cost and schedule.", project: "darlington-bwrx-300", source: { publisher: "World Nuclear News", url: "https://www.world-nuclear-news.org/articles/opg-to-revise-timeline-and-cost-of-first-smr-unit" } },
  { when: "During the year", title: "Long Mott", text: "Dow expects to make a preliminary investment decision.", project: "long-mott-xe-100", source: { publisher: "POWER", url: "https://www.powermag.com/texas-first-advanced-nuclear-grant-round-draws-1-66b-in-demand-awards-up-to-345m/" } },
  { when: "Late in the year", title: "MARVEL", text: "Planned full-power operation.", project: "inl-marvel", dev: "marvel-full-power-target-late-2027" },
];

function sourceOf(item: Item): Source {
  if (item.source) return item.source;
  const s = getDevelopments().find((d) => d.slug === item.dev)?.provenance.sources[0];
  // Stops the build if a record this page relies on is renamed or removed.
  if (!s?.url || !s.publisher) throw new Error(`${PATH}: no source for "${item.title}" (${item.dev})`);
  return { publisher: s.publisher, url: s.url };
}

const faq = [
  {
    q: "How many SMRs started operating in 2026?",
    a: "SMR Atlas records no new SMR power plant entering commercial operation in 2026. Seven US test reactors reached first criticality, but these are small test machines, not commercial power plants.",
  },
  {
    q: "Which SMRs received a US construction permit in 2026?",
    a: "Three projects: TerraPower's Kemmerer Unit 1 in Wyoming (9 March), the Tennessee Valley Authority's Clinch River Unit 1 (28 September) and Long Mott in Texas (9 November). A construction permit does not allow a plant to operate.",
  },
  {
    q: "Which SMRs started construction in 2026?",
    a: "Darlington in Canada, Kemmerer Unit 1 in the United States, the first RITM-200N unit at Jizzakh in Uzbekistan and Xuwei Unit 3 in China all have a construction start or first concrete recorded in 2026.",
  },
];

const FIGURES = [
  ["7", "US test reactors reached first criticality"],
  ["3", "construction permits issued by the US NRC"],
  ["4", "larger projects started construction or poured first concrete"],
  ["0", "new SMR power plants entered commercial operation"],
] as const;

export default function YearInReviewPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={faqLd(faq)} />
      <JsonLd data={breadcrumbLd([{ href: "", label: "Home" }, { href: PATH, label: "SMRs in 2026" }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: TITLE,
          description: DESCRIPTION,
          datePublished: PUBLISHED,
          dateModified: PUBLISHED,
          author: { "@type": "Organization", name: "SMR Atlas", url: "https://smratlas.com" },
          publisher: { "@type": "Organization", name: "SMR Atlas", url: "https://smratlas.com" },
          mainEntityOfPage: `https://smratlas.com${PATH}`,
        }}
      />
      <PageHeader
        kicker="Year in review"
        title="Small modular reactors in 2026"
        description="Test reactors in the United States started up one after another and four larger projects began construction. No new SMR power plant entered commercial operation."
        updated={PUBLISHED}
      />
      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {FIGURES.map(([n, label]) => (
          <div key={label} className="card flex flex-col-reverse justify-end px-4 py-4">
            <dt className="mt-1 text-sm text-muted">{label}</dt>
            <dd className="text-3xl font-semibold tabular-nums">{n}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-12 space-y-12">
        <Block id="criticality" title="Seven US test reactors reached criticality" text="Criticality means the nuclear chain reaction sustains itself. Most of these tests produced little or no power, and none is a commercial plant." items={CRITICALITY} />
        <Block id="permits" title="The NRC issued three construction permits" text="A construction permit lets a company build. It needs a separate licence to operate." items={PERMITS} />
        <Block id="construction" title="Four larger projects started construction" text="Dates are those recorded by the IAEA, the company or the public body named as the source." items={CONSTRUCTION} />
        <Block id="setbacks" title="Setbacks" items={SETBACKS} />
        <section aria-labelledby="stages-h" id="stages" className="scroll-mt-36">
          <h2 id="stages-h" className="text-xl font-semibold tracking-tight">Where projects stood at the end of 2026</h2>
          <p className="mt-1 text-sm text-muted">
            SMR Atlas tracked {TOTAL} projects in 30 countries on 31 December 2026, including test reactors and projects that were stopped in earlier years.
          </p>
          <ul className="mt-4 max-w-2xl space-y-2 text-sm">
            {SNAPSHOT.map(([label, n]) => (
              <li key={label} className="grid grid-cols-[10rem_1fr_2rem] items-center gap-3">
                <span>{label}</span>
                <span className="h-2.5 rounded-full bg-surface-2" aria-hidden>
                  <span className="block h-full rounded-full bg-brand-teal" style={{ width: `${(n / SNAPSHOT[0][1]) * 100}%` }} />
                </span>
                <span className="text-right tabular-nums">{n}</span>
              </li>
            ))}
          </ul>
        </section>
        <Block id="2027" title="What to watch in 2027" text="These are targets and plans. They can move." items={WATCH} />
        <section aria-labelledby="questions-h" id="questions" className="scroll-mt-36">
          <h2 id="questions-h" className="text-xl font-semibold tracking-tight">Common questions</h2>
          <dl className="mt-4 max-w-3xl space-y-6">
            {faq.map((f) => (
              <div key={f.q}>
                <dt className="font-semibold">{f.q}</dt>
                <dd className="mt-1 text-foreground/90">{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>
        <p className="text-sm">
          <Link href="/smr-status" className="link">See which SMRs are running or being built today</Link>, <Link href="/licensing" className="link">follow licensing</Link> or{" "}
          <Link href="/updates" className="link">read the latest updates</Link>.
        </p>
      </div>
    </div>
  );
}

function Block({ id, title, text, items }: { id: string; title: string; text?: string; items: Item[] }) {
  const slugs = new Set(getProjects().map((p) => p.slug));
  return (
    <section aria-labelledby={`${id}-h`} id={id} className="scroll-mt-36">
      <h2 id={`${id}-h`} className="text-xl font-semibold tracking-tight">{title}</h2>
      {text && <p className="mt-1 max-w-3xl text-sm text-muted">{text}</p>}
      <ol className="mt-4 divide-y divide-border border-y border-border">
        {items.map((item) => {
          if (item.project && !slugs.has(item.project)) throw new Error(`${PATH}: unknown project ${item.project}`);
          const s = sourceOf(item);
          return (
            <li key={item.title} className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6">
              <p className="text-sm text-muted">{item.when}</p>
              <div className="max-w-3xl">
                <h3 className="font-semibold">
                  {item.project ? <Link href={`/projects/${item.project}`} className="hover:text-link hover:underline">{item.title}</Link> : item.title}
                </h3>
                <p className="mt-0.5 text-foreground/90">{item.text}</p>
                <p className="mt-1 text-xs text-muted">
                  Source: <a href={s.url} target="_blank" rel="noopener noreferrer" className="link">{s.publisher}</a>
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
