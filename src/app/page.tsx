import Link from "next/link";
import { ArrowRight, Download, Map as MapIcon, Quote } from "lucide-react";
import { DATASET_LAST_UPDATED, FAMILIES, KPI_GROUPS } from "@/data";
import { getDesign, getProjects, getStats } from "@/lib/data";
import { buildSearchIndex } from "@/lib/search";
import { KpiBar } from "@/components/home/KpiBar";
import { MapPreview } from "@/components/home/MapPreview";
import { CapacityChart } from "@/components/home/CapacityChart";
import { CountryBreakdown } from "@/components/home/CountryBreakdown";
import { HeroSearch } from "@/components/home/HeroSearch";
import { UpdatesFeed } from "@/components/home/UpdatesFeed";
import { getFeedItems } from "@/lib/feed";
import { LatestNews } from "@/components/home/LatestNews";
import { FamilyExplorer } from "@/components/home/FamilyExplorer";
import { CompanyHighlights } from "@/components/home/CompanyHighlights";
import { StageBadge } from "@/components/ui/StageBadge";
import { CountUp } from "@/components/ui/CountUp";

function SectionHeader({ id, title, kicker, href, linkLabel }: { id: string; title: string; kicker?: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        {kicker && <p className="mb-1 text-xs font-semibold tracking-wider text-brand-teal uppercase">{kicker}</p>}
        <h2 id={id} className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h2>
      </div>
      {href && (
        <Link href={href} className="link inline-flex shrink-0 items-center gap-1 text-sm font-medium">
          {linkLabel} <ArrowRight className="size-4" aria-hidden />
        </Link>
      )}
    </div>
  );
}

export default function Home() {
  const stats = getStats();
  const featured = getProjects().filter((p) => p.featured).slice(0, 6);
  const searchIndex = buildSearchIndex();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "SMR Atlas — Global Small Modular Reactor Projects",
    description:
      "Open dataset of small modular reactor projects, designs, developers and policy events worldwide, compiled from IAEA ARIS/PRIS, national regulators and official publications.",
    url: "https://smratlas.com",
    license: "https://creativecommons.org/licenses/by/4.0/",
    dateModified: DATASET_LAST_UPDATED,
    creator: { "@type": "Organization", name: "SMR Atlas", url: "https://smratlas.com" },
    keywords: ["small modular reactor", "SMR", "nuclear energy", "advanced reactors", "IAEA", "NRC"],
    distribution: [{ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: "https://smratlas.com/data/projects.csv" }],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      {/* ---------------- Hero ---------------- */}
      <section className="relative border-b border-border" style={{ backgroundImage: "var(--hero-glow)" }}>
        <div className="mx-auto grid max-w-7xl gap-10 px-4 pt-14 pb-12 sm:px-6 sm:pt-20 lg:grid-cols-[1.35fr_1fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-emerald opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex size-2 rounded-full bg-brand-emerald" />
              </span>
              Last updated <time dateTime={DATASET_LAST_UPDATED} className="font-semibold text-foreground">{DATASET_LAST_UPDATED}</time>
            </span>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.4rem] lg:leading-[1.05]">
              The global atlas of <span className="text-link">small modular reactors</span>
            </h1>
            <p className="mt-4 max-w-xl text-lg text-muted">
              Every SMR project, design and developer — compiled from IAEA, NRC and national regulators into one citable,
              open dataset.
            </p>
            <div className="mt-7">
              <HeroSearch index={searchIndex} />
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/map" className="btn btn-primary">
                <MapIcon className="size-4" aria-hidden />
                Open interactive map
              </Link>
              <a href="/data/projects.csv" download className="btn btn-secondary">
                <Download className="size-4" aria-hidden />
                Download CSV
              </a>
            </div>
          </div>

          {/* Live counter panel */}
          <aside aria-label="Dataset at a glance" className="card p-6">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
              {[
                ["Projects", stats.projects, "var(--brand-blue)"],
                ["Countries", stats.countries, "var(--brand-teal)"],
                ["Designs", stats.designs, "var(--brand-indigo)"],
                ["MWe in pipeline", stats.activeMWe, "var(--brand-emerald)"],
              ].map(([label, value, color]) => (
                <div key={label as string} className="border-l-2 pl-3" style={{ borderColor: color as string }}>
                  <dt className="text-xs font-medium tracking-wider text-muted uppercase">{label}</dt>
                  <dd className="mt-1 text-3xl font-semibold tracking-tight">
                    <CountUp value={value as number} />
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-6">
              <p className="mb-2 text-xs font-medium text-muted">Projects by stage</p>
              <div className="flex h-2.5 overflow-hidden rounded-full bg-surface-2">
                {KPI_GROUPS.map((g) =>
                  stats.byKpiGroup[g.id] ? (
                    <span
                      key={g.id}
                      title={`${g.label}: ${stats.byKpiGroup[g.id]}`}
                      style={{ width: `${(stats.byKpiGroup[g.id] / stats.projects) * 100}%`, backgroundColor: g.color }}
                      className="border-r-2 border-surface last:border-r-0"
                    />
                  ) : null,
                )}
              </div>
            </div>
          </aside>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 pt-10 sm:px-6">
        <section aria-labelledby="kpi-h">
          <h2 id="kpi-h" className="sr-only">Projects by stage</h2>
          <KpiBar />
        </section>

        <section aria-labelledby="map-h" className="grid gap-6 lg:grid-cols-[1.75fr_1fr]">
          <div>
            <SectionHeader id="map-h" kicker="Global deployment" title="Where SMRs are being built" href="/map" linkLabel="Full map" />
            <MapPreview />
          </div>
          <div>
            <SectionHeader id="pipe-h" kicker="Pipeline" title="What’s in the pipeline" />
            <div className="space-y-6">
              <CapacityChart />
              <CountryBreakdown />
            </div>
          </div>
        </section>

        <section aria-labelledby="upd-h" className="grid gap-6 lg:grid-cols-[1fr_1.35fr]">
          <div>
            <SectionHeader id="upd-h" kicker="Developments & policy" title="Latest updates" href="/updates" linkLabel="All updates" />
            <UpdatesFeed updates={getFeedItems().slice(0, 120)} />
          </div>
          <div>
            <SectionHeader id="feat-h" kicker="Spotlight" title="Featured projects" href="/projects" linkLabel="Browse all" />
            <ul className="grid gap-4 sm:grid-cols-2">
              {featured.map((p) => {
                const design = p.designSlug ? getDesign(p.designSlug) : undefined;
                return (
                  <li key={p.slug}>
                    <Link href={`/projects/${p.slug}`} className="group card block h-full p-5 transition-all hover:-translate-y-0.5 hover:border-brand-teal">
                      <div className="flex items-start justify-between gap-3">
                        <StageBadge stage={p.stage} />
                        <span className="rounded-md bg-surface-2 px-2 py-0.5 font-mono text-[11px] text-muted">
                          {design ? FAMILIES[design.family].label : ""}
                        </span>
                      </div>
                      <h3 className="mt-3 font-semibold group-hover:text-link">{p.name}</h3>
                      <p className="mt-1 text-sm text-muted">{[p.site, p.region].filter(Boolean).join(", ")}</p>
                      <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-3 text-xs">
                        <div><dt className="text-muted">Design</dt><dd className="font-medium">{design?.name ?? "Not recorded"}</dd></div>
                        <div><dt className="text-muted">Units</dt><dd className="font-medium tabular-nums">{p.units ?? "—"}</dd></div>
                        <div><dt className="text-muted">MWe</dt><dd className="font-medium tabular-nums">{p.capacityMWe != null ? p.capacityMWe.toLocaleString("en-US") : "—"}</dd></div>
                      </dl>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section aria-labelledby="news-h">
          <SectionHeader id="news-h" kicker="In the news" title="Latest SMR headlines" href="/news" linkLabel="All SMR news" />
          <LatestNews />
        </section>

        <section aria-labelledby="fam-h">
          <SectionHeader id="fam-h" kicker="Technology" title="Explore reactor families" href="/designs" linkLabel="All designs & vessels to scale" />
          <FamilyExplorer />
        </section>

        <section aria-labelledby="co-h">
          <SectionHeader id="co-h" kicker="Developers" title="Leading technology vendors" href="/companies" linkLabel="All companies" />
          <CompanyHighlights />
        </section>

        {/* Cite / open data band */}
        <section className="card flex flex-col items-start gap-5 overflow-hidden bg-[linear-gradient(120deg,#005689,color-mix(in_srgb,var(--brand-teal)_30%,#005689))] p-8 text-white sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-sm font-medium text-white/85">
              <Quote className="size-4" aria-hidden /> Open data · CC BY 4.0
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">Use it, cite it, build on it.</h2>
            <p className="mt-2 text-sm text-white/85">
              Every record links to its primary source. Download the full dataset or copy a ready-made citation for your
              paper, article or report.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <a href="/data/projects.csv" download className="btn bg-white text-[#0b4f7c] hover:bg-white/90">
              <Download className="size-4" aria-hidden /> Projects CSV
            </a>
            <Link href="/downloads#cite" className="btn border border-white/40 text-white hover:bg-white/10">
              Cite this data
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
