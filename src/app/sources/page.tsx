import type { Metadata } from "next";
import Link from "next/link";
import { getDesign } from "@/lib/data";
import { allDesignImages, guideImages, KIND_LABEL } from "@/lib/images";
import { DATASET_LAST_UPDATED, SOURCE_RECORDS } from "@/data";
import { sourceClassLabel } from "@/lib/labels";
import { PageHeader } from "@/components/ui/PageHeader";
import { FilterableList } from "@/components/ui/FilterableList";

export const metadata: Metadata = {
  title: "Sources & Documents — Every Cited SMR Source",
  description:
    "Directory of the primary documents behind SMR Atlas records: regulator decisions, government releases, company filings, IAEA/NEA reports and press coverage, with publisher, class and access dates.",
  alternates: { canonical: "/sources" },
};

const CLASS_COLOR: Record<string, string> = {
  regulator_primary: "var(--stage-licensing)",
  government_primary: "var(--brand-indigo)",
  company_primary: "var(--brand-teal)",
  iaea_or_nea: "var(--brand-blue)",
  reputable_press: "var(--brand-amber)",
  academic_primary: "var(--brand-emerald)",
  peer_reviewed: "var(--brand-emerald)",
  directory_or_aggregator: "var(--muted)",
};

export default function SourcesPage() {
  const classes = Object.entries(
    SOURCE_RECORDS.reduce<Record<string, number>>((m, s) => ((m[s.sourceClass] = (m[s.sourceClass] ?? 0) + 1), m), {}),
  ).sort((a, b) => b[1] - a[1]);
  const publishers = Object.entries(SOURCE_RECORDS.reduce<Record<string, number>>((m, s) => ((m[s.publisher] = (m[s.publisher] ?? 0) + 1), m), {}))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12);
  const primary = SOURCE_RECORDS.filter((s) => s.sourceClass.endsWith("_primary")).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <PageHeader
        kicker="Research"
        title="Sources & documents"
        description={`${SOURCE_RECORDS.length.toLocaleString("en-US")} documents cited by project, design, licensing, policy and agreement records — ${Math.round((primary / SOURCE_RECORDS.length) * 100)}% are primary sources (regulators, governments, companies, academia).`}
        updated={DATASET_LAST_UPDATED}
      />
      <div className="mb-8 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <section aria-labelledby="cls-h" className="card p-5">
          <h2 id="cls-h" className="text-sm font-semibold">By source class</h2>
          <div className="mt-3 flex h-3 overflow-hidden rounded-full" aria-hidden>
            {classes.map(([c, n]) => (
              <span key={c} style={{ width: `${(n / SOURCE_RECORDS.length) * 100}%`, backgroundColor: CLASS_COLOR[c] ?? "var(--muted)" }} />
            ))}
          </div>
          <ul className="mt-4 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
            {classes.map(([c, n]) => (
              <li key={c} className="flex items-center gap-2">
                <span className="size-2.5 rounded-full" style={{ backgroundColor: CLASS_COLOR[c] ?? "var(--muted)" }} aria-hidden />
                <span className="flex-1">{sourceClassLabel(c)}</span>
                <span className="text-muted tabular-nums">{n}</span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="pub-h" className="card p-5">
          <h2 id="pub-h" className="text-sm font-semibold">Most-cited publishers</h2>
          <ol className="mt-3 space-y-1.5 text-sm">
            {publishers.map(([p, n]) => (
              <li key={p} className="flex justify-between gap-3">
                <span className="truncate">{p}</span>
                <span className="text-muted tabular-nums">{n}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
      <FilterableList
        src="/data/sources.json"
        noun="sources"
        dense
        placeholder="Search titles, publishers, domains…"
        facets={[
          { id: "class", label: "Class", options: Object.fromEntries(classes.map(([c]) => [c, { label: sourceClassLabel(c), color: CLASS_COLOR[c] }])) },
          { id: "year", label: "Year", top: 12 },
        ]}
      />
      <p className="mt-6 text-xs text-muted">
        Linked documents and quoted text belong to their publishers.
      </p>

      <section id="image-credits" aria-labelledby="img-h" className="mt-12 scroll-mt-28">
        <h2 id="img-h" className="text-lg font-semibold">Image credits</h2>
        <p className="mt-1 text-sm text-muted">Design images are stored only when the file carries a free licence and has been checked by eye against the named design. Designs without such an image keep their schematic.</p>
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border text-muted">
              <tr><th className="px-4 py-2 font-medium">Design or page</th><th className="px-4 py-2 font-medium">Image</th><th className="px-4 py-2 font-medium">Author</th><th className="px-4 py-2 font-medium">Licence</th><th className="px-4 py-2 font-medium">Retrieved</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {allDesignImages().map((i) => (
                <tr key={i.design + i.file}>
                  <td className="px-4 py-2"><Link href={`/designs/${i.design}`} className="link">{getDesign(i.design)?.name ?? i.design}</Link></td>
                  <td className="px-4 py-2"><a href={i.sourceUrl} target="_blank" rel="noopener" className="link">{KIND_LABEL[i.kind]}: {i.file}</a></td>
                  <td className="px-4 py-2">{i.author}</td>
                  <td className="px-4 py-2">{i.licenseUrl ? <a href={i.licenseUrl} target="_blank" rel="noopener license" className="link">{i.license}</a> : i.license}</td>
                  <td className="px-4 py-2 tabular-nums">{i.retrieved}</td>
                </tr>
              ))}
              {guideImages().map((i) => (
                <tr key={i.file}>
                  <td className="px-4 py-2"><Link href="/what-is-an-smr" className="link">What is an SMR?</Link></td>
                  <td className="px-4 py-2"><a href={i.sourceUrl} target="_blank" rel="noopener" className="link">{i.kind === "diagram" ? "Diagram" : "Photo"}: {i.file}</a></td>
                  <td className="px-4 py-2">{i.author}</td>
                  <td className="px-4 py-2">{i.licenseUrl ? <a href={i.licenseUrl} target="_blank" rel="noopener license" className="link">{i.license}</a> : i.license}</td>
                  <td className="px-4 py-2 tabular-nums">{i.retrieved}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
