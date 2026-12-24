import type { Metadata } from "next";
import { RelatedNews } from "@/components/news/RelatedNews";
import { breadcrumbLd, clip, pageTitle } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ExternalLink, FileCheck2 } from "lucide-react";
import { FAMILIES } from "@/data";
import {
  getCompanies,
  getCompany,
  getCountryByCode,
  getDesignsByCompany,
  getProjectsByCompany,
  getProjectsByDesign,
  getProgrammesFor,
  getUpdatesFor,
} from "@/lib/data";
import { COOLANT_LABEL, formatDate } from "@/lib/rows-core";
import { roleLabel } from "@/lib/labels";
import { Attribution, ProgrammeList, SourceList } from "@/components/ui/records";
import { CiteShare } from "@/components/ui/CiteShare";
import { FamilyGlyph } from "@/components/ui/FamilyGlyph";
import { Facts, OrgAvatar, OWNERSHIP_LABEL, ProjectTable, UpdateList } from "@/components/ui/shared";

export function generateStaticParams() {
  return getCompanies().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/companies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = getCompany(slug);
  if (!c) return {};
  const designs = getDesignsByCompany(slug);
  const lead = designs.slice(0, 2).map((d) => d.name).join(", ");
  const title = `${c.name}: ${lead ? `${lead} and SMR projects` : "SMR projects and role"}`;
  return {
    title: pageTitle(title),
    description: clip(`${c.summary} Projects, designs and updates for ${c.shortName ?? c.name}.`),
    alternates: { canonical: `/companies/${c.slug}` },
    openGraph: { title, description: c.summary, url: `/companies/${c.slug}`, images: ["/opengraph-image"] },
  };
}

export default async function CompanyPage({ params }: PageProps<"/companies/[slug]">) {
  const { slug } = await params;
  const c = getCompany(slug);
  if (!c) notFound();
  const country = getCountryByCode(c.countryCode);
  const projects = getProjectsByCompany(slug);
  const designs = getDesignsByCompany(slug);
  const updates = getUpdatesFor({ company: slug });
  const agreements = getProgrammesFor({ company: slug });
  const roleIn = (projectSlug: string) =>
    projects.find((p) => p.slug === projectSlug)?.companies.filter((x) => x.companySlug === slug).map((x) => roleLabel(x.role));

  const org = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: c.name,
    ...(c.website ? { url: c.website } : {}),
    description: c.summary,
  };

  return (
    <article>
      <JsonLd data={breadcrumbLd([{ href: "/companies", label: "Companies" }, { href: `/companies/${c.slug}`, label: c.name }])} />
      <JsonLd data={org} />
      <header className="border-b border-border bg-[linear-gradient(180deg,color-mix(in_srgb,var(--brand-indigo)_9%,transparent),transparent_85%)]">
        <div className="mx-auto max-w-7xl px-4 pt-8 pb-10 sm:px-6">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs text-muted">
            <Link href="/companies" className="hover:text-link">Companies</Link>
            <ChevronRight className="size-3" aria-hidden />
            <span className="text-foreground">{c.shortName ?? c.name}</span>
          </nav>
          <div className="mt-5 flex items-start gap-5">
            <OrgAvatar company={c} size="lg" />
            <div className="min-w-0">
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{c.name}</h1>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {c.roles.map((r) => (
                  <span key={r} className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-medium ring-1 ring-border">{roleLabel(r)}</span>
                ))}
              </div>
            </div>
          </div>
          <p className="mt-5 max-w-3xl text-foreground/90">{c.summary}</p>
          <div className="mt-8">
            <Facts
              items={[
                ["Headquarters", country ? <Link key="c" href={`/countries/${country.slug}`} className="hover:text-link">{country.name}</Link> : <span key="c" className="text-muted">{c.countryCode || "Not recorded"}</span>],
                ["Ownership", OWNERSHIP_LABEL[c.ownership]],
                ["Founded", c.founded ?? "—"],
                ["Projects tracked", projects.length],
              ]}
            />
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-10">
          {designs.length > 0 && (
            <section aria-labelledby="d-h">
              <h2 id="d-h" className="text-lg font-semibold">Designs</h2>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                {designs.map((d) => (
                  <li key={d.slug}>
                    <Link href={`/designs/${d.slug}`} className="group card flex h-full gap-4 p-5 hover:border-brand-teal">
                      <FamilyGlyph family={d.family} size={40} />
                      <div className="min-w-0">
                        <h3 className="font-semibold group-hover:text-link">{d.name}</h3>
                        <p className="text-xs text-muted">{FAMILIES[d.family].longName}</p>
                        <p className="mt-2 text-xs">
                          {d.moduleMWe != null && <><span className="font-semibold tabular-nums">{d.moduleMWe} MWe</span> · </>}{COOLANT_LABEL[d.coolant] ?? d.coolant} ·{" "}
                          {getProjectsByDesign(d.slug).length} projects
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="p-h">
            <h2 id="p-h" className="text-lg font-semibold">Projects</h2>
            {projects.length > 0 && (
              <p className="mt-1 text-sm text-muted">
                Roles: {[...new Set(projects.flatMap((p) => roleIn(p.slug) ?? []))].join(", ")}
              </p>
            )}
            <div className="mt-4">
              <ProjectTable projects={projects} showCountry />
            </div>
          </section>

          {agreements.length > 0 && (
            <section aria-labelledby="agr-h">
              <h2 id="agr-h" className="text-lg font-semibold">Agreements & programmes</h2>
              <div className="mt-4">
                <ProgrammeList programmes={agreements} />
              </div>
            </section>
          )}

          {c.milestones && c.milestones.length > 0 && (
            <section aria-labelledby="ms-h">
              <h2 id="ms-h" className="text-lg font-semibold">Corporate milestones</h2>
              <ol className="mt-4 ml-2 border-l-2 border-border">
                {c.milestones.map((m) => (
                  <li key={`${m.date}-${m.text}`} className="relative pb-4 pl-6 last:pb-0">
                    <span className="absolute top-1.5 -left-[7px] size-3 rounded-full bg-brand-teal ring-4 ring-background" aria-hidden />
                    <p className="text-xs font-medium text-muted">{formatDate(m.date)}</p>
                    <p className="text-sm">{m.text}</p>
                    {m.source && (
                      <a href={m.source.url} target="_blank" rel="noopener" className="link text-xs">{m.source.publisher}</a>
                    )}
                  </li>
                ))}
              </ol>
            </section>
          )}

          {updates.length > 0 && (
            <section aria-labelledby="u-h">
              <h2 id="u-h" className="text-lg font-semibold">Updates</h2>
              <div className="mt-4">
                <UpdateList updates={updates} />
              </div>
            </section>
          )}

          <RelatedNews by="companies" value={c.slug} />

          <section aria-labelledby="src-h">
            <h2 id="src-h" className="text-lg font-semibold">Sources & provenance</h2>
            <div className="card mt-4 space-y-4 p-5">
              <Attribution provenance={c.provenance} />
              {c.ownershipNotes && <p className="text-sm text-muted">{c.ownershipNotes}</p>}
              <SourceList sources={c.provenance.sources} />
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <div className="card space-y-3 p-5 text-sm">
            <h2 className="font-semibold">Profile</h2>
            {c.website ? (
              <a href={c.website} target="_blank" rel="noopener" className="link inline-flex items-center gap-1 break-all">
                {c.website.replace(/^https?:\/\//, "").replace(/\/$/, "")} <ExternalLink className="size-3.5 shrink-0" aria-hidden />
              </a>
            ) : (
              <p className="text-muted">Website not recorded</p>
            )}
            {c.tickers?.length ? <p><span className="text-muted">Listed: </span><span className="font-mono font-medium">{c.tickers.join(", ")}</span></p> : null}
            <p className="flex items-center gap-2 border-t border-border pt-3 text-xs text-muted">
              <FileCheck2 className="size-4 text-brand-emerald" aria-hidden /> Last verified {c.provenance.lastVerified}
            </p>
            {c.provenance.notes && <p className="text-xs text-muted">{c.provenance.notes}</p>}
          </div>
          <CiteShare title={c.name} path={`/companies/${c.slug}`} updated={c.provenance.lastVerified} />
        </aside>
      </div>
    </article>
  );
}
