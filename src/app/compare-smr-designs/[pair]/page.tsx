import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DATASET_LAST_UPDATED, FAMILIES, STAGES } from "@/data";
import { COMPARISONS, comparisonsFor } from "@/data/comparisons";
import type { Design } from "@/types/smr";
import { getCompany, getCountryByCode, getDesign, getProjectsByDesign } from "@/lib/data";
import { activeProjects, RANK } from "@/lib/lead-project";
import { COOLANT_LABEL } from "@/lib/rows-core";
import { breadcrumbLd, clip, faqLd, inCountry } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { StageBadge } from "@/components/ui/StageBadge";

const find = (slug: string) => COMPARISONS.find((c) => c.slug === slug);
const SHOWN = 6;
/** What a reader must know about a lead project beyond its recorded stage. */
const CAVEAT: Record<string, string> = {
  "nuscale-doicesti": "Its owner is now comparing other US designs, so NuScale may not be used there.",
};

export const dynamicParams = false;
export function generateStaticParams() {
  return COMPARISONS.map((c) => ({ pair: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/compare-smr-designs/[pair]">): Promise<Metadata> {
  const c = find((await params).pair);
  if (!c) return {};
  const title = `${c.names[0]} vs ${c.names[1]}: Size, Technology and Status`;
  return {
    title: { absolute: title },
    description: clip(c.answer),
    alternates: { canonical: `/compare-smr-designs/${c.slug}` },
  };
}

const place = (code: string) => {
  const country = getCountryByCode(code);
  return country ? inCountry(country) : code;
};
const power = (n: number | null, unit: string, basis?: string) =>
  n == null ? "Not recorded" : `${n.toLocaleString("en")} ${unit}${basis === "net" || basis === "gross" ? ` (${basis})` : ""}`;

export default async function ComparisonPage({ params }: PageProps<"/compare-smr-designs/[pair]">) {
  const c = find((await params).pair);
  if (!c) notFound();
  const [a, b] = c.designs.map((s) => {
    const d = getDesign(s);
    if (!d) throw new Error(`comparison ${c.slug}: unknown design ${s}`);
    return d;
  }) as [Design, Design];
  const sides = [
    { d: a, name: c.names[0], active: activeProjects(a.slug) },
    { d: b, name: c.names[1], active: activeProjects(b.slug) },
  ];

  const rows: [string, (s: (typeof sides)[number]) => React.ReactNode][] = [
    ["Electrical output per reactor", ({ d }) => power(d.moduleMWe, "MWe", d.moduleMWeBasis)],
    ["Thermal output per reactor", ({ d }) => power(d.moduleMWt, "MWt")],
    ["Reactor type", ({ d }) => FAMILIES[d.family].longName],
    ["Coolant", ({ d }) => COOLANT_LABEL[d.coolant] ?? d.coolant],
    ["Vendor", ({ d }) => d.vendorSlugs.map((s, i) => <span key={s}>{i > 0 && ", "}<Link href={`/companies/${s}`} className="link">{getCompany(s)?.name ?? s}</Link></span>)],
    ["Country of origin", ({ d }) => (d.originCountry ? getCountryByCode(d.originCountry)?.name : undefined) ?? "Not recorded"],
    ["Active projects recorded", ({ active }) => active.length],
    ["Most advanced project", ({ active: [p] }) => (p ? <><Link href={`/projects/${p.slug}`} className="link mr-2">{p.shortName}</Link><StageBadge stage={p.stage} /></> : "None active")],
  ];

  const size = (() => {
    if (a.moduleMWe == null || b.moduleMWe == null) return null;
    const [big, small] = a.moduleMWe >= b.moduleMWe ? sides : [...sides].reverse();
    return big.d.moduleMWe === small.d.moduleMWe
      ? `Both are rated at ${a.moduleMWe} MWe per reactor.`
      : `${big.name}. It is rated at ${big.d.moduleMWe} MWe per reactor, compared with ${small.d.moduleMWe} MWe for ${small.name}.`;
  })();
  const stageText = (s: (typeof sides)[number]) => {
    const p = s.active[0];
    return p ? `${s.name}'s most advanced project is ${p.shortName} in ${place(p.countryCode)}, at the ${STAGES[p.stage].label.toLowerCase()} stage.${CAVEAT[p.slug] ? ` ${CAVEAT[p.slug]}` : ""}` : `No active ${s.name} project is recorded.`;
  };
  const rank = (s: (typeof sides)[number]) => (s.active[0] ? RANK.indexOf(STAGES[s.active[0].stage].kpiGroup) : RANK.length);
  const ahead = rank(sides[0]) === rank(sides[1]) ? "Their lead projects are at the same stage." : `${(rank(sides[0]) < rank(sides[1]) ? sides[0] : sides[1]).name} is further along.`;
  const faq = [
    ...(size ? [{ q: `Which is bigger, ${c.names[0]} or ${c.names[1]}?`, a: size }] : []),
    { q: `Which is further along, ${c.names[0]} or ${c.names[1]}?`, a: `${ahead} ${sides.map(stageText).join(" ")}` },
  ];
  const others = [...new Set([...comparisonsFor(a.slug), ...comparisonsFor(b.slug)])].filter((o) => o.slug !== c.slug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={faqLd(faq)} />
      <JsonLd data={breadcrumbLd([{ href: "", label: "Home" }, { href: "/compare-smr-designs", label: "Compare SMR designs" }, { href: `/compare-smr-designs/${c.slug}`, label: `${c.names[0]} vs ${c.names[1]}` }])} />
      <PageHeader kicker="Comparison" title={`${c.names[0]} vs ${c.names[1]}`} description={c.answer} updated={DATASET_LAST_UPDATED} />

      <div className="card overflow-x-auto">
        <table className="w-full text-sm [overflow-wrap:anywhere] sm:[overflow-wrap:normal]">
          <caption className="sr-only">{c.names[0]} and {c.names[1]} side by side</caption>
          <thead className="border-b border-border bg-surface-2">
            <tr>
              <td className="px-3 py-3 sm:px-4" />
              {sides.map(({ d, name }) => (
                <th key={d.slug} scope="col" className="px-3 py-3 sm:px-4 text-left font-semibold"><Link href={`/designs/${d.slug}`} className="hover:text-link">{name}</Link></th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map(([label, cell]) => (
              <tr key={label} className="align-top">
                <th scope="row" className="w-[28%] px-3 py-3 sm:px-4 text-left font-medium text-muted">{label}</th>
                {sides.map((s) => <td key={s.d.slug} className="px-3 py-3 sm:px-4">{cell(s)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section aria-labelledby="differences-h" className="mt-12 max-w-3xl">
        <h2 id="differences-h" className="text-xl font-semibold tracking-tight">Main differences</h2>
        <div className="mt-4 space-y-5">
          {c.points.map((p) => (
            <div key={p.title}>
              <h3 className="font-semibold">{p.title}</h3>
              <p className="mt-1 text-foreground/90">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="where-h" className="mt-12">
        <h2 id="where-h" className="text-xl font-semibold tracking-tight">Where each one is planned or being built</h2>
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          {sides.map(({ d, name, active }) => (
            <div key={d.slug}>
              <h3 className="font-semibold">{name}</h3>
              {active.length === 0 && <p className="mt-2 text-sm text-muted">No active projects recorded.</p>}
              <ul className="mt-2 divide-y divide-border border-y border-border text-sm">
                {active.slice(0, SHOWN).map((p) => (
                  <li key={p.slug} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <span><Link href={`/projects/${p.slug}`} className="hover:text-link hover:underline">{p.name}</Link> <span className="text-muted">· {getCountryByCode(p.countryCode)?.name ?? p.countryCode}</span></span>
                    <StageBadge stage={p.stage} />
                  </li>
                ))}
              </ul>
              {getProjectsByDesign(d.slug).length > Math.min(active.length, SHOWN) && (
                <p className="mt-2 text-sm"><Link href={`/designs/${d.slug}`} className="link">All {getProjectsByDesign(d.slug).length} {name} projects</Link></p>
              )}
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="questions-h" className="mt-12 max-w-3xl">
        <h2 id="questions-h" className="text-xl font-semibold tracking-tight">Common questions</h2>
        <dl className="mt-4 space-y-6">
          {faq.map((f) => (
            <div key={f.q}>
              <dt className="font-semibold">{f.q}</dt>
              <dd className="mt-1 text-foreground/90">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="mt-10 max-w-3xl text-sm text-muted">
        Sources are listed on the <Link href={`/designs/${a.slug}`} className="link">{c.names[0]}</Link> and <Link href={`/designs/${b.slug}`} className="link">{c.names[1]}</Link> pages and on each project page.
      </p>

      <nav aria-labelledby="more-h" className="mt-8">
        <h2 id="more-h" className="text-sm font-semibold">More comparisons</h2>
        <ul className="mt-3 flex flex-wrap gap-2 text-sm">
          {others.map((o) => (
            <li key={o.slug}><Link href={`/compare-smr-designs/${o.slug}`} className="card block px-3 py-2 hover:border-brand-teal">{o.names[0]} vs {o.names[1]}</Link></li>
          ))}
          <li><Link href="/compare-smr-designs" className="card block px-3 py-2 hover:border-brand-teal">All leading designs</Link></li>
        </ul>
      </nav>
    </div>
  );
}
