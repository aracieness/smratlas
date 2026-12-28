import type { Metadata } from "next";
import { RelatedNews } from "@/components/news/RelatedNews";
import { clip, pageTitle } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ExternalLink, Info } from "lucide-react";
import { FAMILIES, STAGES } from "@/data";
import { getProgrammesFor, getProjectDetail, getProjects, getProjectsByDesign, getRegulatoryActionsFor } from "@/lib/data";
import { BASIS_LABEL, COOLANT_LABEL, formatDate, formatMWe } from "@/lib/rows-core";
import { roleLabel } from "@/lib/labels";
import { Attribution, ProgrammeList, RecordDetails, RegulatoryList, SourceList } from "@/components/ui/records";
import { StageBadge } from "@/components/ui/StageBadge";
import { CiteShare } from "@/components/ui/CiteShare";
import { FamilyGlyph } from "@/components/ui/FamilyGlyph";
import { LocatorMap } from "@/components/projects/LocatorMap";
import { CATEGORY_META } from "@/lib/categories";
import type { SourceRef } from "@/types/smr";

export function generateStaticParams() {
  return getProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const d = getProjectDetail(slug);
  if (!d) return {};
  const { project: p, design, country } = d;
  const title = `${p.name} — ${design ? `${design.name} ` : ""}${p.designClass === "microreactor" ? "microreactor" : "SMR"} project in ${country?.name ?? p.countryCode}`;
  const description = `${STAGES[p.stage].label}${design ? ` · ${design.name}` : ""}${p.capacityMWe != null ? ` · ${formatMWe(p.capacityMWe)}` : ""} · ${[p.site, p.region, country?.name].filter(Boolean).join(", ")}. ${p.summary}`;
  return {
    title: pageTitle(title),
    description: clip(description),
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: { title, description, type: "article", url: `/projects/${p.slug}` },
  };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const detail = getProjectDetail(slug);
  if (!detail) notFound();
  const { project: p, design, country, companies, updates } = detail;
  const stage = STAGES[p.stage];
  const siblings = design ? getProjectsByDesign(design.slug).filter((x) => x.slug !== p.slug) : [];

  const sources: SourceRef[] = [
    ...p.provenance.sources,
    ...p.timeline.flatMap((m) => m.sources ?? (m.source ? [m.source] : [])),
  ].filter((s, i, a) => a.findIndex((x) => x.url === s.url) === i);
  const actions = getRegulatoryActionsFor({ project: p.slug });
  const agreements = getProgrammesFor({ project: p.slug });
  const scope = p.capacityScope === "module" ? " per module" : p.capacityScope === "unit" ? " per unit" : "";

  const facts: [string, React.ReactNode][] = [
    [
      "Capacity",
      p.capacityMWe != null ? (
        <>
          <span className="tabular-nums">{p.capacityMWe.toLocaleString("en-US")}</span> <span className="text-sm font-normal text-muted">MWe{scope}</span>
          <span className="block text-xs font-normal text-muted">
            {BASIS_LABEL[p.capacityBasis]}
            {p.capacityDerived ? ", derived by source" : ""}
            {p.thermalMWt != null ? ` · ${p.thermalMWt.toLocaleString("en-US")} MWt` : ""}
          </span>
        </>
      ) : (
        <span className="text-muted">Not recorded{p.thermalMWt != null ? <span className="block text-xs font-normal">{p.thermalMWt.toLocaleString("en-US")} MWt</span> : null}</span>
      ),
    ],
    ["Modules / units", p.units != null ? <>{p.units}{p.unitsOperating != null ? <span className="block text-xs font-normal text-muted">{p.unitsOperating} operating</span> : null}</> : <span className="text-muted">Not recorded</span>],
    ["Construction start", p.constructionStart ? formatDate(p.constructionStart) : <span className="text-muted">{p.constructionPermit ? `Permit ${formatDate(p.constructionPermit)}` : "—"}</span>],
    [p.stage === "operating" ? "Commercial operation" : "Target operation", formatDate(p.commercialOperation)],
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Projects", item: "https://smratlas.com/projects" },
      { "@type": "ListItem", position: 2, name: country?.name, item: `https://smratlas.com/countries/${country?.slug}` },
      { "@type": "ListItem", position: 3, name: p.name, item: `https://smratlas.com/projects/${p.slug}` },
    ],
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      {/* Header band, tinted with the stage color */}
      <header
        className="border-b border-border"
        style={{ backgroundImage: `linear-gradient(180deg, color-mix(in srgb, ${stage.color} 10%, transparent), transparent 85%)` }}
      >
        <div className="mx-auto max-w-7xl px-4 pt-8 pb-10 sm:px-6">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-xs text-muted">
            <Link href="/projects" className="hover:text-link">Projects</Link>
            <ChevronRight className="size-3" aria-hidden />
            <Link href={country ? `/countries/${country.slug}` : "/countries"} className="hover:text-link">{country?.name ?? "Countries"}</Link>
            <ChevronRight className="size-3" aria-hidden />
            <span className="text-foreground">{p.shortName}</span>
          </nav>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <StageBadge stage={p.stage} size="md" />
            {design && (
              <span className="rounded-md bg-surface px-2 py-1 font-mono text-xs text-muted ring-1 ring-border">
                {FAMILIES[design.family].label} · {COOLANT_LABEL[design.coolant]}
              </span>
            )}
          </div>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{p.name}</h1>
          <p className="mt-1.5 text-muted">
            {[p.site, p.region, country?.name].filter(Boolean).join(", ")}
            {p.designClass === "microreactor" && <span className="ml-2 rounded bg-surface px-1.5 py-0.5 text-xs ring-1 ring-border">Microreactor</span>}
            {p.purpose === "research_test" && <span className="ml-2 rounded bg-surface px-1.5 py-0.5 text-xs ring-1 ring-border">Research / test reactor</span>}
          </p>
          {p.stageDetail && (
            <p className="mt-3 inline-flex items-start gap-2 rounded-lg bg-surface px-3 py-2 text-sm ring-1 ring-border">
              <Info className="mt-0.5 size-4 shrink-0" style={{ color: stage.color }} aria-hidden />
              {p.stageDetail}
            </p>
          )}

          <dl className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
            {facts.map(([k, v]) => (
              <div key={k} className="card p-4">
                <dt className="text-xs font-medium text-muted">{k}</dt>
                <dd className="mt-1 text-xl font-semibold tracking-tight">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-10">
          <section aria-labelledby="ov-h">
            <h2 id="ov-h" className="text-lg font-semibold">Overview</h2>
            <p className="mt-2 leading-relaxed text-foreground/90">{p.summary}</p>
            {!design && <p className="mt-2 text-sm text-muted">Reactor design: not recorded — the sources name no selected design for this project.</p>}
          </section>

          {/* Timeline */}
          <section aria-labelledby="tl-h">
            <h2 id="tl-h" className="text-lg font-semibold">Timeline</h2>
            {p.timeline.length === 0 && <p className="mt-2 text-sm text-muted">No dated developments recorded yet.</p>}
            <ol className="relative mt-4 ml-2 border-l-2 border-border">
              {p.timeline.map((m) => (
                <li key={`${m.date}-${m.label}`} className="relative pb-6 pl-6 last:pb-0">
                  <span
                    className={`absolute top-1 -left-[9px] size-4 rounded-full ring-4 ring-background ${m.planned ? "border-2 border-dashed bg-surface" : ""}`}
                    style={m.planned ? { borderColor: stage.color } : { backgroundColor: stage.color }}
                    aria-hidden
                  />
                  <p className="text-xs font-medium text-muted">
                    <time dateTime={m.date}>{formatDate(m.date)}</time>
                    {m.planned && <span className="ml-2 rounded bg-surface-2 px-1.5 py-px text-[10px] tracking-wide uppercase">Planned</span>}
                  </p>
                  <p className={`mt-0.5 font-medium ${m.planned ? "text-muted" : ""}`}>{m.label}</p>
                  {m.detail && <p className="mt-0.5 text-sm text-muted">{m.detail}</p>}
                  {m.source && (
                    <a href={m.source.url} target="_blank" rel="noopener" className="link mt-0.5 inline-flex items-center gap-1 text-xs">
                      {m.source.publisher} <ExternalLink className="size-3" aria-hidden />
                    </a>
                  )}
                </li>
              ))}
            </ol>
          </section>

          {/* Technology */}
          {design && (
            <section aria-labelledby="tech-h">
              <h2 id="tech-h" className="text-lg font-semibold">Technology</h2>
              <div className="card mt-4 flex flex-col gap-6 p-6 sm:flex-row">
                <div className="shrink-0">
                  <FamilyGlyph family={design.family} size={64} />
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={`/designs/${design.slug}`} className="text-lg font-semibold hover:text-link">{design.name}</Link>
                  <p className="text-sm text-muted">{FAMILIES[design.family].longName}</p>
                  <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
                    {[
                      ["Output / module", [design.moduleMWe != null ? `${design.moduleMWe} MWe` : null, design.moduleMWt != null ? `${design.moduleMWt} MWt` : null].filter(Boolean).join(" · ") || "Not recorded"],
                      ["Coolant", COOLANT_LABEL[design.coolant] ?? design.coolant],
                      ["Moderator", design.moderator ?? "—"],
                      ["Spectrum", design.spectrum === "unknown" ? "Not recorded" : design.spectrum],
                      ["Fuel", design.fuel ?? "Not recorded"],
                      ["Enrichment", design.enrichmentPct ? (design.enrichmentPct[0] === design.enrichmentPct[1] ? `${design.enrichmentPct[0]}%` : `${design.enrichmentPct[0]}–${design.enrichmentPct[1]}%`) : "—"],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <dt className="text-xs text-muted">{k}</dt>
                        <dd className="font-medium capitalize">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <ul className="mt-4 space-y-1.5 text-sm">
                    {design.keyFeatures.map((f) => (
                      <li key={f} className="flex gap-2">
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-teal" aria-hidden />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}

          {/* Updates */}
          {updates.length > 0 && (
            <section aria-labelledby="up-h">
              <h2 id="up-h" className="text-lg font-semibold">Related updates</h2>
              <ul className="card mt-4 divide-y divide-border">
                {updates.map((u) => (
                  <li key={u.slug} className="flex gap-3 p-4">
                    <span className="mt-1.5 size-2.5 shrink-0 rounded-full" style={{ backgroundColor: CATEGORY_META[u.category].color }} aria-hidden />
                    <div>
                      <p className="text-xs text-muted">{formatDate(u.date)} · {CATEGORY_META[u.category].label}</p>
                      <p className="font-medium">{u.title}</p>
                      <p className="mt-0.5 text-sm text-muted">{u.summary}</p>
                      <a href={u.source.url} target="_blank" rel="noopener" className="link mt-1 inline-flex items-center gap-1 text-xs">
                        {u.source.publisher} <ExternalLink className="size-3" aria-hidden />
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="lic-h">
            <h2 id="lic-h" className="text-lg font-semibold">Licensing & permissions</h2>
            <div className="mt-4">
              <RegulatoryList actions={actions} show="none" />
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

          <RelatedNews by="projects" value={p.slug} />

          <RecordDetails text={p.recordNotes} provenance={p.provenance} />

          {/* Sources */}
          <section aria-labelledby="src-h">
            <h2 id="src-h" className="text-lg font-semibold">Sources & provenance</h2>
            <div className="card mt-4 p-5">
              <Attribution provenance={p.provenance} />
              {p.provenance.notes && <p className="mt-2 rounded-lg bg-surface-2 p-3 text-sm text-muted">{p.provenance.notes}</p>}
              <div className="mt-4">
                <SourceList sources={sources} />
              </div>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          {p.location ? (
            <div className="card p-5">
              <LocatorMap lat={p.location.lat} lng={p.location.lng} color={stage.color} label={`${p.site}, ${country?.name}`} />
              <p className="mt-3 text-center font-mono text-xs text-muted">
                {p.location.lat.toFixed(3)}°, {p.location.lng.toFixed(3)}°
              </p>
              {p.locationPrecision && p.locationPrecision !== "exact" && (
                <p className="mt-1 text-center text-[11px] text-muted">Approximate ({p.locationPrecision.replace("_", " ")} precision)</p>
              )}
              <Link href={`/map?focus=${p.slug}`} className="link mt-2 block text-center text-sm font-medium">View on interactive map</Link>
            </div>
          ) : (
            <div className="card p-5 text-sm text-muted">Site not disclosed — the project is listed but not mapped.</div>
          )}

          <div className="card p-5">
            <h2 className="text-sm font-semibold">Organizations</h2>
            {companies.length === 0 && <p className="mt-2 text-sm text-muted">No organizations recorded.</p>}
            <ul className="mt-3 space-y-3">
              {companies.map(({ company, role }) => (
                <li key={`${company.slug}-${role}`} className="flex items-center justify-between gap-3">
                  <Link href={`/companies/${company.slug}`} className="text-sm font-medium hover:text-link">{company.shortName ?? company.name}</Link>
                  <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] text-muted">{roleLabel(role)}</span>
                </li>
              ))}
            </ul>
          </div>

          {p.licensing && p.licensing.length > 0 && (
            <div className="card p-5">
              <h2 className="text-sm font-semibold">Licensing</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {p.licensing.map((l) => (
                  <li key={l.reference}>
                    <span className="font-medium">{l.authority}</span> — <span className="text-muted">{l.reference}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <CiteShare title={p.name} path={`/projects/${p.slug}`} updated={p.provenance.lastVerified} />

          {siblings.length > 0 && (
            <div className="card p-5">
              <h2 className="text-sm font-semibold">Other {design?.name} projects</h2>
              <ul className="mt-3 space-y-2">
                {siblings.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/projects/${s.slug}`} className="flex items-center gap-2 text-sm hover:text-link">
                      <span className="size-2 rounded-full" style={{ backgroundColor: STAGES[s.stage].color }} aria-hidden />
                      {s.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </article>
  );
}
