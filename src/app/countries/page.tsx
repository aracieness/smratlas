import type { Metadata } from "next";
import Link from "next/link";
import { DATASET_LAST_UPDATED } from "@/data";
import { getCountrySummaries } from "@/lib/data";
import { PageHeader } from "@/components/ui/PageHeader";
import { StageBar } from "@/components/ui/shared";
import { CountryChoropleth } from "@/components/countries/CountryMaps";

export const metadata: Metadata = {
  title: "SMRs by Country: Projects and National Policy",
  description:
    "Small modular reactor activity by country: projects by stage, capacity, regulators and national SMR policy for Canada, the United States, China, the UK, Russia, Argentina and more.",
  alternates: { canonical: "/countries" },
};

export default function CountriesPage() {
  const summaries = getCountrySummaries();
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6">
      <PageHeader
        kicker="Countries"
        title="SMR programs by country"
        description={`${summaries.length} countries with tracked SMR projects, their regulators and national policy.`}
        updated={DATASET_LAST_UPDATED}
      />

      <CountryChoropleth summaries={summaries.map((s) => ({ name: s.country.name, slug: s.country.slug, count: s.projects.length }))} />

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {summaries.map(({ country: c, projects, byGroup, activeMWe, companies }) => (
          <li key={c.code}>
            <Link href={`/countries/${c.slug}`} className="group card flex h-full flex-col p-5 transition-all hover:-translate-y-0.5 hover:border-brand-teal">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-lg bg-surface-2 font-mono text-sm font-bold">{c.code}</span>
                <div>
                  <h2 className="font-semibold group-hover:text-link">{c.name}</h2>
                  <p className="text-xs text-muted">{c.region}{c.regulator ? ` · Regulator: ${c.regulator.acronym}` : ""}</p>
                </div>
              </div>
              <dl className="mt-4 grid grid-cols-3 gap-2 text-xs">
                <div><dt className="text-muted">Projects</dt><dd className="text-lg font-semibold tabular-nums">{projects.length}</dd></div>
                <div><dt className="text-muted">Pipeline MWe</dt><dd className="text-lg font-semibold tabular-nums">{activeMWe.toLocaleString("en-US")}</dd></div>
                <div><dt className="text-muted">Organizations</dt><dd className="text-lg font-semibold tabular-nums">{companies.length}</dd></div>
              </dl>
              <div className="mt-3">
                <StageBar byGroup={byGroup} total={projects.length} />
              </div>
              <p className="mt-4 line-clamp-3 text-sm text-foreground/85">{c.policySummary}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
