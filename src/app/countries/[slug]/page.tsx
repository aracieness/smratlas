import type { Metadata } from "next";
import { RelatedNews } from "@/components/news/RelatedNews";
import { breadcrumbLd, clip, inCountry, pageTitle } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ExternalLink, Landmark } from "lucide-react";
import { FAMILIES, KPI_GROUPS } from "@/data";
import { getCountries, getCountry, getCountrySummaries, getPoliciesFor, getProgrammesFor, getRegulatoryActionsFor, getUpdatesFor } from "@/lib/data";
import { PolicyList, ProgrammeList, RegulatoryList } from "@/components/ui/records";
import { CiteShare } from "@/components/ui/CiteShare";
import { Facts, OrgAvatar, ProjectTable, StageBar, UpdateList } from "@/components/ui/shared";
import { CountryMap } from "@/components/countries/CountryMaps";

export function generateStaticParams() {
  return getCountries().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/countries/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = getCountrySummaries().find((x) => x.country.slug === slug);
  if (!s) return {};
  const n = s.projects.length;
  const title = `SMRs in ${inCountry(s.country)}: ${n ? `${n} small modular reactor project${n === 1 ? "" : "s"}` : "small modular reactor policy and plans"}`;
  const description = `${n ? `${n} small modular reactor project${n === 1 ? "" : "s"}` : "Small modular reactor plans"} in ${inCountry(s.country)}: sites, reactor designs, stage and dates, plus licensing, agreements and national policy.`;
  return {
    title: pageTitle(title),
    description: clip(description),
    alternates: { canonical: `/countries/${slug}` },
    openGraph: { title, description, url: `/countries/${slug}`, images: ["/opengraph-image"] },
  };
}

export default async function CountryPage({ params }: PageProps<"/countries/[slug]">) {
  const { slug } = await params;
  const country = getCountry(slug);
  if (!country) notFound();
  const s = getCountrySummaries().find((x) => x.country.slug === slug)!;
  const updates = getUpdatesFor({ country: country.code });
  const policies = getPoliciesFor(country.code);
  const actions = getRegulatoryActionsFor({ country: country.code });
  const agreements = getProgrammesFor({ country: country.code });

  return (
    <article>
      <JsonLd data={breadcrumbLd([{ href: "/countries", label: "Countries" }, { href: `/countries/${country.slug}`, label: country.name }])} />
      <header className="border-b border-border bg-[linear-gradient(180deg,color-mix(in_srgb,var(--brand-teal)_9%,transparent),transparent_85%)]">
        <div className="mx-auto max-w-7xl px-4 pt-8 pb-10 sm:px-6">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs text-muted">
            <Link href="/countries" className="hover:text-link">Countries</Link>
            <ChevronRight className="size-3" aria-hidden />
            <span className="text-foreground">{country.name}</span>
          </nav>
          <div className="mt-5 flex items-center gap-4">
            <span className="grid size-14 place-items-center rounded-xl bg-surface font-mono text-lg font-bold ring-1 ring-border">{country.code}</span>
            <div>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl"><span className="sr-only">Small modular reactors in </span>{country.name}</h1>
              <p className="text-muted">{country.region}</p>
            </div>
          </div>
          <div className="mt-8">
            <Facts
              items={[
                ["Projects", s.projects.length],
                ["Recorded pipeline", <>{s.activeMWe.toLocaleString("en-US")} <span className="text-sm font-normal text-muted">MWe</span></>],
                ["Designs originating here", s.designs.length],
                ["Regulator", country.regulator?.acronym ?? "—"],
              ]}
            />
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0 space-y-10">
          {country.policySummary && (
            <section aria-labelledby="pol-h">
              <h2 id="pol-h" className="text-lg font-semibold">National SMR policy</h2>
              <p className="mt-2 leading-relaxed text-foreground/90">{country.policySummary}</p>
            </section>
          )}

          <section aria-labelledby="pr-h">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 id="pr-h" className="text-lg font-semibold">Projects</h2>
              {s.projects.length > 0 && <Link href={`/projects?country=${country.code}`} className="link text-sm">Filter in database</Link>}
            </div>
            <div className="mt-3 mb-4 max-w-md">
              <StageBar byGroup={s.byGroup} total={s.projects.length} />
              <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
                {KPI_GROUPS.filter((g) => s.byGroup[g.id]).map((g) => (
                  <li key={g.id} className="flex items-center gap-1.5">
                    <span className="size-2 rounded-full" style={{ backgroundColor: g.color }} aria-hidden />
                    {g.label} <span className="font-semibold text-foreground tabular-nums">{s.byGroup[g.id]}</span>
                  </li>
                ))}
              </ul>
            </div>
            <ProjectTable projects={s.projects} />
          </section>

          {(s.designs.length > 0 || s.companies.length > 0) && (
            <section aria-labelledby="eco-h" className="grid gap-6 md:grid-cols-2">
              <div>
                <h2 id="eco-h" className="text-lg font-semibold">Organizations based here</h2>
                <ul className="card mt-4 max-h-[26rem] divide-y divide-border overflow-y-auto">
                  {s.companies.map((c) => (
                    <li key={c.slug}>
                      <Link href={`/companies/${c.slug}`} className="flex items-center gap-3 p-3 hover:bg-surface-2/60">
                        <OrgAvatar company={c} />
                        <span className="text-sm font-medium">{c.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="text-lg font-semibold">Designs developed here</h2>
                {s.designs.length ? (
                  <ul className="card mt-4 max-h-[26rem] divide-y divide-border overflow-y-auto">
                    {s.designs.map((d) => (
                      <li key={d.slug}>
                        <Link href={`/designs/${d.slug}`} className="flex items-center justify-between gap-3 p-3 text-sm hover:bg-surface-2/60">
                          <span className="font-medium">{d.name}</span>
                          <span className="shrink-0 font-mono text-xs text-muted">{FAMILIES[d.family].label}{d.moduleMWe != null ? ` · ${d.moduleMWe} MWe` : ""}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="card mt-4 p-4 text-sm text-muted">No domestic designs tracked.</p>
                )}
              </div>
            </section>
          )}

          {policies.length > 0 && (
            <section aria-labelledby="pi-h">
              <h2 id="pi-h" className="text-lg font-semibold">Policy instruments</h2>
              <div className="mt-4">
                <PolicyList policies={policies} />
              </div>
            </section>
          )}

          {actions.length > 0 && (
            <section aria-labelledby="lic-h">
              <h2 id="lic-h" className="text-lg font-semibold">Licensing & permissions</h2>
              <div className="mt-4">
                <RegulatoryList actions={actions} show="project" />
              </div>
            </section>
          )}

          {agreements.length > 0 && (
            <section aria-labelledby="agr-h">
              <h2 id="agr-h" className="text-lg font-semibold">Agreements & programmes</h2>
              <div className="mt-4">
                <ProgrammeList programmes={agreements} />
              </div>
            </section>
          )}

          <RelatedNews by="countries" value={country.code} />

          {updates.length > 0 && (
            <section aria-labelledby="up-h">
              <h2 id="up-h" className="text-lg font-semibold">Updates</h2>
              <div className="mt-4">
                <UpdateList updates={updates} />
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-6">
          <div className="card overflow-hidden">
            <CountryMap name={country.name} projects={s.projects} />
          </div>
          {country.regulator && (
            <div className="card p-5">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Landmark className="size-4 text-brand-blue dark:text-brand-sky" aria-hidden /> Nuclear regulator
              </h2>
              <p className="mt-2 text-sm font-medium">{country.regulator.name}</p>
              {country.regulator.url && (
                <a href={country.regulator.url} target="_blank" rel="noopener" className="link mt-1 inline-flex items-center gap-1 text-xs">
                  {country.regulator.url.replace(/^https?:\/\//, "").replace(/\/$/, "")} <ExternalLink className="size-3" aria-hidden />
                </a>
              )}
            </div>
          )}
          <CiteShare title={`SMR activity in ${country.name}`} path={`/countries/${country.slug}`} updated={country.provenance.lastVerified} />
        </aside>
      </div>
    </article>
  );
}
