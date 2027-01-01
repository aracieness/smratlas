import type { Metadata } from "next";
import Link from "next/link";
import { DATASET_LAST_UPDATED, FAMILIES, STAGES } from "@/data";
import { COOLANT_LABEL } from "@/lib/rows-core";
import type { Design } from "@/types/smr";
import { getCompany, getDesign, getDesigns, getProjectsByDesign } from "@/lib/data";
import { COMPARISONS } from "@/data/comparisons";
import { activeProjects, RANK } from "@/lib/lead-project";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { StageBadge } from "@/components/ui/StageBadge";

export const metadata: Metadata = {
  title: { absolute: "SMR Designs Compared: BWRX-300, Xe-100, Natrium, Rolls-Royce SMR" },
  description:
    "Leading small modular reactor designs side by side: output, reactor type, coolant, fuel, vendor and how far their most advanced project has got.",
  alternates: { canonical: "/compare-smr-designs" },
};

/** Always listed because people look for them by name; the rest are added by number of projects. */
const CORE = ["bwrx-300", "xe-100", "natrium", "rolls-royce-smr", "nuscale-us460", "smr-300"];
const SIZE = 14;

/** The furthest-along active project that uses the design. */
const lead = (d: Design) => activeProjects(d.slug)[0];

export default function CompareDesignsPage() {
  const core = CORE.flatMap((s) => getDesign(s) ?? []);
  const rest = getDesigns()
    .filter((d) => !CORE.includes(d.slug) && d.designClass !== "microreactor" && d.moduleMWe != null && lead(d))
    .sort((a, b) => RANK.indexOf(STAGES[lead(a).stage].kpiGroup) - RANK.indexOf(STAGES[lead(b).stage].kpiGroup) || getProjectsByDesign(b.slug).length - getProjectsByDesign(a.slug).length)
    .slice(0, SIZE - core.length);
  const rows = [...core, ...rest];

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Leading small modular reactor designs",
    itemListElement: rows.map((d, i) => ({ "@type": "ListItem", position: i + 1, name: d.name, url: `https://smratlas.com/designs/${d.slug}` })),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={itemList} />
      <PageHeader
        kicker="Comparison"
        title="Leading SMR designs compared"
        description={`${rows.length} small modular reactor designs side by side: size, technology, vendor and the most advanced project recorded for each.`}
        updated={DATASET_LAST_UPDATED}
      />
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[60rem] text-sm">
          <caption className="sr-only">Output, type, coolant, vendor and most advanced project of leading SMR designs</caption>
          <thead className="border-b border-border bg-surface-2 text-xs text-muted">
            <tr>
              {["Design", "MWe per module", "Reactor type", "Coolant", "Vendor", "Projects", "Most advanced project"].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 text-left font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((d) => {
              const p = lead(d);
              return (
                <tr key={d.slug} className="align-top hover:bg-surface-2/60">
                  <th scope="row" className="px-4 py-3 text-left font-medium"><Link href={`/designs/${d.slug}`} className="hover:text-link">{d.name}</Link></th>
                  <td className="px-4 py-3 tabular-nums">{d.moduleMWe ?? "Not recorded"}</td>
                  <td className="px-4 py-3">{FAMILIES[d.family].longName}</td>
                  <td className="px-4 py-3">{COOLANT_LABEL[d.coolant] ?? d.coolant}</td>
                  <td className="px-4 py-3">
                    {d.vendorSlugs.length
                      ? d.vendorSlugs.map((s, i) => (
                          <span key={s}>{i > 0 && ", "}<Link href={`/companies/${s}`} className="hover:text-link">{getCompany(s)?.shortName ?? getCompany(s)?.name ?? s}</Link></span>
                        ))
                      : "Not recorded"}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{getProjectsByDesign(d.slug).length}</td>
                  <td className="px-4 py-3">
                    {p ? <><Link href={`/projects/${p.slug}`} className="mr-2 hover:text-link">{p.shortName}</Link><StageBadge stage={p.stage} /></> : "None active"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <section aria-labelledby="pairs-h" className="mt-12">
        <h2 id="pairs-h" className="text-xl font-semibold tracking-tight">Two designs head to head</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {COMPARISONS.map((c) => (
            <li key={c.slug}>
              <Link href={`/compare-smr-designs/${c.slug}`} className="card block px-4 py-3 text-sm font-medium hover:border-brand-teal">{c.names[0]} vs {c.names[1]}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="notes-h" className="mt-12">
        <h2 id="notes-h" className="text-xl font-semibold tracking-tight">What sets the best-known designs apart</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {core.map((d) => (
            <article key={d.slug} className="card p-5">
              <h3 className="font-semibold"><Link href={`/designs/${d.slug}`} className="hover:text-link">{d.name}</Link></h3>
              <p className="mt-1 text-xs text-muted">{FAMILIES[d.family].longName}{d.moduleMWe != null ? ` · ${d.moduleMWe} MWe` : ""}</p>
              {d.keyFeatures.length > 0 ? (
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">{d.keyFeatures.slice(0, 4).map((k) => <li key={k}>{k}</li>)}</ul>
              ) : (
                <p className="mt-3 text-sm">{d.summary}</p>
              )}
            </article>
          ))}
        </div>
      </section>

      <p className="mt-10 max-w-3xl text-sm text-muted">
        The first six designs are the ones readers most often look up. The others are the non-microreactor designs whose projects are furthest along. Figures are per reactor module and come from the
        sources listed on each design page. <Link href="/designs" className="link">See all {getDesigns().length} designs</Link>,{" "}
        <Link href="/reactor-types" className="link">read how the reactor types differ</Link> or <Link href="/smr-status" className="link">check which SMRs are running</Link>.
      </p>
    </div>
  );
}
