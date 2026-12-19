import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DATASET_LAST_UPDATED, FAMILIES, STAGES } from "@/data";
import { REACTOR_FAMILIES } from "@/types/smr";
import { getDesigns, getProjects } from "@/lib/data";
import { COOLANT_LABEL } from "@/lib/rows-core";
import { FamilyGlyph, FAMILY_COLOR } from "@/components/ui/FamilyGlyph";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "SMR Reactor Types Explained — iPWR, BWR, HTGR, SFR, LFR, MSR, FHR, Heat-pipe",
  description:
    "How the main small modular reactor technologies differ — coolant, neutron spectrum, fuel and output — with the number of designs and projects tracked for each.",
  alternates: { canonical: "/reactor-types" },
};

export default function ReactorTypesPage() {
  const designs = getDesigns();
  const projects = getProjects();
  const rows = REACTOR_FAMILIES.map((id) => {
    const ds = designs.filter((d) => d.family === id);
    const slugs = new Set(ds.map((d) => d.slug));
    const ps = projects.filter((p) => p.designSlug && slugs.has(p.designSlug));
    const mwe = ds.map((d) => d.moduleMWe).filter((v): v is number => v != null);
    const coolants = [...new Set(ds.map((d) => d.coolant).filter((c) => c !== "unknown"))];
    const spectra = [...new Set(ds.map((d) => d.spectrum).filter((s) => s !== "unknown"))];
    const top = ds
      .map((d) => ({ d, n: ps.filter((p) => p.designSlug === d.slug).length }))
      .sort((a, b) => b.n - a.n)
      .slice(0, 5);
    const operating = ps.filter((p) => STAGES[p.stage].kpiGroup === "operating").length;
    return { id, meta: FAMILIES[id], ds, ps, mwe, coolants, spectra, top, operating };
  }).filter((r) => r.ds.length > 0);
  const maxDesigns = Math.max(...rows.map((r) => r.ds.length));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader
        kicker="Technology"
        title="Reactor types explained"
        description="Small modular reactors span very different technologies. Each family below is defined by its coolant and neutron physics — which set its temperature, fuel, size and the uses it suits."
        updated={DATASET_LAST_UPDATED}
      />
      <section aria-labelledby="cmp-h" className="card mb-10 overflow-x-auto">
        <h2 id="cmp-h" className="sr-only">Families compared</h2>
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-surface-2 text-xs text-muted">
            <tr>
              <th scope="col" className="px-4 py-3 text-left font-medium">Family</th>
              <th scope="col" className="px-4 py-3 text-left font-medium">Designs</th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Projects</th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Operating</th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Module output</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <tr key={r.id}>
                <th scope="row" className="px-4 py-3 text-left font-medium">
                  <a href={`#${r.id}`} className="inline-flex items-center gap-2 hover:text-link">
                    <span className="size-2.5 rounded-full" style={{ backgroundColor: FAMILY_COLOR[r.id] }} aria-hidden />
                    {r.meta.label}
                  </a>
                </th>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2 rounded-full" style={{ width: `${(r.ds.length / maxDesigns) * 8}rem`, backgroundColor: FAMILY_COLOR[r.id] }} aria-hidden />
                    <span className="tabular-nums">{r.ds.length}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-right tabular-nums">{r.ps.length}</td>
                <td className="px-4 py-3 text-right tabular-nums">{r.operating || "—"}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums text-muted">
                  {r.mwe.length ? `${Math.min(...r.mwe)}–${Math.max(...r.mwe)} MWe` : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        {rows.map((r) => (
          <article key={r.id} id={r.id} className="card scroll-mt-24 overflow-hidden">
            <div className="h-1.5" style={{ backgroundColor: FAMILY_COLOR[r.id] }} aria-hidden />
            <div className="p-6">
              <div className="flex items-start gap-4">
                <FamilyGlyph family={r.id} size={56} />
                <div>
                  <h2 className="text-xl font-semibold">{r.meta.label}</h2>
                  <p className="text-sm text-muted">{r.meta.longName}</p>
                </div>
              </div>
              <p className="mt-4 leading-relaxed text-foreground/90">{r.meta.description}</p>
              <dl className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-surface-2 p-3 text-xs">
                <div><dt className="text-muted">Designs</dt><dd className="text-base font-semibold tabular-nums">{r.ds.length}</dd></div>
                <div><dt className="text-muted">Projects</dt><dd className="text-base font-semibold tabular-nums">{r.ps.length}</dd></div>
                <div><dt className="text-muted">Output range</dt><dd className="text-base font-semibold tabular-nums">{r.mwe.length ? `${Math.min(...r.mwe)}–${Math.max(...r.mwe)}` : "—"}<span className="text-xs font-normal text-muted"> MWe</span></dd></div>
              </dl>
              {(r.coolants.length > 0 || r.spectra.length > 0) && (
                <p className="mt-3 text-xs text-muted">
                  {r.coolants.length > 0 && <>Coolants: {r.coolants.map((c) => COOLANT_LABEL[c] ?? c).join(", ")}</>}
                  {r.spectra.length > 0 && <> · Spectrum: {r.spectra.join(", ")}</>}
                </p>
              )}
              <h3 className="mt-4 text-xs font-semibold tracking-wider text-muted uppercase">Leading designs</h3>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {r.top.map(({ d, n }) => (
                  <li key={d.slug}>
                    <Link href={`/designs/${d.slug}`} className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-1 text-xs font-medium hover:text-link">
                      {d.name}
                      {n > 0 && <span className="text-muted tabular-nums">{n}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href={`/designs?family=${r.id}`} className="link mt-4 inline-flex items-center gap-1 text-sm font-medium">
                All {r.ds.length} {r.meta.label} designs <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
