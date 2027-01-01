import type { Metadata } from "next";
import { RelatedNews } from "@/components/news/RelatedNews";
import { DesignGallery } from "@/components/designs/DesignGallery";
import { getDesignImages } from "@/lib/images";
import { clip, pageTitle } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ExternalLink, FileCheck2, Ruler } from "lucide-react";
import { FAMILIES } from "@/data";
import { comparisonsFor } from "@/data/comparisons";
import { getCompany, getCountryByCode, getDesign, getDesigns, getProgrammesFor, getProjectsByDesign, getRegulatoryActionsFor, getUpdatesFor } from "@/lib/data";
import { Attribution, ProgrammeList, RecordDetails, RegulatoryList, SourceList } from "@/components/ui/records";
import { COOLANT_LABEL } from "@/lib/rows-core";
import { CiteShare } from "@/components/ui/CiteShare";
import { FamilyGlyph, FAMILY_COLOR } from "@/components/ui/FamilyGlyph";
import { Facts, OrgAvatar, ProjectTable, UpdateList } from "@/components/ui/shared";
import type { Application, Deployment, Design, FuelType } from "@/types/smr";

const APPLICATION_LABEL: Record<Application, string> = {
  electricity: "Electricity",
  "process-heat": "Industrial process heat",
  "district-heating": "District heating",
  hydrogen: "Hydrogen",
  desalination: "Desalination",
  "data-center": "Data centers",
  "remote-power": "Remote / off-grid power",
  "research-demo": "Research & demonstration",
  "coal-to-nuclear": "Coal-plant repowering",
};
const DEPLOYMENT_LABEL: Record<Deployment, string> & Record<string, string> = { land: "Land-based", floating: "Floating", marine: "Marine", transportable: "Transportable" };
const FUEL_LABEL: Record<FuelType, string> & Record<string, string> = {
  UO2: "UO₂",
  TRISO: "TRISO particles",
  "HALEU-metal": "HALEU metallic",
  MOX: "MOX",
  nitride: "Nitride",
  "molten-salt-fuel": "Fuel dissolved in salt",
  other: "Other",
};
const cap = (s?: string) => (s ? s[0].toUpperCase() + s.slice(1).replace(/-/g, " ") : "—");

export function generateStaticParams() {
  return getDesigns().map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/designs/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const d = getDesign(slug);
  if (!d) return {};
  const fam = FAMILIES[d.family];
  const title = `${d.name} — ${d.moduleMWe != null ? `${d.moduleMWe} MWe ` : ""}${fam.label} ${d.designClass === "microreactor" ? "microreactor" : "SMR"} design`;
  const description = `${d.summary} Specs, licensing, vendors and ${getProjectsByDesign(slug).length} tracked projects.`;
  return {
    title: pageTitle(title),
    description: clip(description),
    alternates: { canonical: `/designs/${slug}` },
    openGraph: { title, description, url: `/designs/${slug}` },
  };
}

/** Single vessel next to a 1.8 m person, both to one scale. */
function VesselFigure({ d }: { d: Design }) {
  if (!d.vessel) return null;
  const { heightM, diameterM, approximate } = d.vessel;
  const H = 260;
  const s = (H - 30) / Math.max(heightM, 10); // px per metre
  const w = diameterM * s;
  const h = heightM * s;
  const head = Math.min(w / 4, h / 4);
  const x = 90;
  const ground = H - 10;
  const top = ground - h;
  const color = FAMILY_COLOR[d.family];
  const p = 1.8 * s;
  return (
    <figure className="card overflow-hidden">
      <figcaption className="flex items-center gap-2 border-b border-border px-5 py-3 text-sm font-semibold">
        <Ruler className="size-4 text-brand-teal" aria-hidden /> Vessel to scale
      </figcaption>
      <svg viewBox={`0 0 ${x + w + 120} ${H + 10}`} className="mx-auto block h-72 w-auto max-w-full" role="img" aria-label={`${d.name} reactor vessel, about ${heightM} m tall and ${diameterM} m wide, next to a 1.8 m person`}>
        <line x1={10} x2={x + w + 110} y1={ground} y2={ground} stroke="var(--border)" strokeWidth={1.5} />
        <g fill="var(--muted)">
          <circle cx={50} cy={ground - p + p * 0.06} r={p * 0.06} />
          <rect x={50 - p * 0.11} y={ground - p + p * 0.14} width={p * 0.22} height={p * 0.42} rx={p * 0.05} />
          <rect x={50 - p * 0.1} y={ground - p * 0.45} width={p * 0.08} height={p * 0.45} />
          <rect x={50 + p * 0.02} y={ground - p * 0.45} width={p * 0.08} height={p * 0.45} />
        </g>
        <path
          d={`M${x},${top + head} A${w / 2},${head} 0 0 1 ${x + w},${top + head} L${x + w},${ground - head} A${w / 2},${head} 0 0 1 ${x},${ground - head} Z`}
          fill={`color-mix(in srgb, ${color} 22%, transparent)`}
          stroke={color}
          strokeWidth={2}
        />
        <rect x={x + w * 0.2} y={ground - head - h * 0.42} width={w * 0.6} height={h * 0.32} rx={3} fill={color} opacity={0.45} />
        {/* height dimension */}
        <g stroke="var(--muted)" strokeWidth={1}>
          <line x1={x + w + 16} x2={x + w + 16} y1={top} y2={ground} />
          <line x1={x + w + 10} x2={x + w + 22} y1={top} y2={top} />
          <line x1={x + w + 10} x2={x + w + 22} y1={ground} y2={ground} />
        </g>
        <text x={x + w + 28} y={(top + ground) / 2} fontSize={14} fontWeight={600} fill="var(--foreground)" dominantBaseline="middle">
          {approximate ? "≈" : ""}{heightM} m
        </text>
        <text x={x + w / 2} y={top - 8} fontSize={12} textAnchor="middle" fill="var(--muted)">⌀ {diameterM} m</text>
      </svg>
      <p className="border-t border-border px-5 py-3 text-xs text-muted">Public approximation; schematic, not engineering data. <Link href="/designs" className="link">Compare all vessels</Link></p>
    </figure>
  );
}

export default async function DesignPage({ params }: PageProps<"/designs/[slug]">) {
  const { slug } = await params;
  const d = getDesign(slug);
  if (!d) notFound();
  const fam = FAMILIES[d.family];
  const color = FAMILY_COLOR[d.family];
  const vendors = d.vendorSlugs.flatMap((s) => getCompany(s) ?? []);
  const projects = getProjectsByDesign(slug);
  const updates = getUpdatesFor({ design: slug });
  const siblingsAll = getDesigns()
    .filter((x) => x.family === d.family && x.slug !== slug)
    .map((x) => ({ d: x, n: getProjectsByDesign(x.slug).length }))
    .sort((a, b) => b.n - a.n || a.d.name.localeCompare(b.d.name));
  const siblings = siblingsAll.slice(0, 8);
  const origin = d.originCountry ? getCountryByCode(d.originCountry) : undefined;
  const actions = getRegulatoryActionsFor({ design: slug });
  const agreements = getProgrammesFor({ design: slug });
  const efficiency = d.moduleMWt && d.moduleMWe ? Math.round((d.moduleMWe / d.moduleMWt) * 100) : null;
  const nr = <span className="font-normal text-muted">Not recorded</span>;
  const specs: [string, React.ReactNode][] = [
    ["Reactor type", fam.longName],
    ["Coolant", COOLANT_LABEL[d.coolant] ?? d.coolant],
    ["Moderator", cap(d.moderator)],
    ["Neutron spectrum", d.spectrum === "unknown" ? nr : cap(d.spectrum)],
    ["Fuel", d.fuel ? (FUEL_LABEL[d.fuel] ?? d.fuel) : nr],
    ["Enrichment", d.enrichmentPct ? (d.enrichmentPct[0] === d.enrichmentPct[1] ? `${d.enrichmentPct[0]}%` : `${d.enrichmentPct[0]}–${d.enrichmentPct[1]}%`) : (d.enrichmentText ?? "—")],
    ["Electric output / module", d.moduleMWe != null ? `${d.moduleMWe} MWe${d.moduleMWeBasis && d.moduleMWeBasis !== "net" && d.moduleMWeBasis !== "unknown" ? ` (${d.moduleMWeBasis})` : ""}` : nr],
    ["Thermal output / module", d.moduleMWt != null ? `${d.moduleMWt} MWt` : nr],
    ["Net efficiency (derived)", efficiency ? `≈${efficiency}%` : "—"],
    ["Typical units per plant", d.typicalUnitsPerPlant ?? "—"],
    ["Deployment", d.deployment ? DEPLOYMENT_LABEL[d.deployment] : "—"],
    ["Size class", d.designClass ? cap(d.designClass) : "—"],
    ["Development status", d.statusText ?? "—"],
    ["Country of origin", origin ? <Link key="o" href={`/countries/${origin.slug}`} className="link">{origin.name}</Link> : (d.originCountry ?? "—")],
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Designs", item: "https://smratlas.com/designs" },
      { "@type": "ListItem", position: 2, name: fam.label, item: `https://smratlas.com/designs?family=${d.family}` },
      { "@type": "ListItem", position: 3, name: d.name, item: `https://smratlas.com/designs/${d.slug}` },
    ],
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="border-b border-border" style={{ backgroundImage: `linear-gradient(180deg, color-mix(in srgb, ${color} 11%, transparent), transparent 85%)` }}>
        <div className="mx-auto max-w-7xl px-4 pt-8 pb-10 sm:px-6">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs text-muted">
            <Link href="/designs" className="hover:text-link">Designs</Link>
            <ChevronRight className="size-3" aria-hidden />
            <Link href={`/designs?family=${d.family}`} className="hover:text-link">{fam.label}</Link>
            <ChevronRight className="size-3" aria-hidden />
            <span className="text-foreground">{d.name}</span>
          </nav>
          <div className="mt-5 flex items-start gap-5">
            <FamilyGlyph family={d.family} size={64} />
            <div className="min-w-0">
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{d.name}</h1>
              <p className="mt-1 text-muted">
                {fam.longName}
                {vendors.length > 0 && " · by "}
                {vendors.map((v, i) => (
                  <span key={v.slug}>
                    {i > 0 && ", "}
                    <Link href={`/companies/${v.slug}`} className="link">{v.shortName ?? v.name}</Link>
                  </span>
                ))}
              </p>
              {d.aliases?.length ? <p className="mt-1 text-xs text-muted">Also known as {d.aliases.join(", ")}</p> : null}
            </div>
          </div>
          <p className="mt-5 max-w-3xl text-foreground/90">{d.summary}</p>
          <div className="mt-8">
            <Facts
              items={[
                ["Electric / module", d.moduleMWe != null ? <>{d.moduleMWe} <span className="text-sm font-normal text-muted">MWe</span></> : nr],
                ["Thermal / module", d.moduleMWt != null ? <>{d.moduleMWt} <span className="text-sm font-normal text-muted">MWt</span></> : nr],
                ["Coolant", COOLANT_LABEL[d.coolant] ?? d.coolant],
                ["Projects tracked", projects.length],
              ]}
            />
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0 space-y-10">
          <DesignGallery images={getDesignImages(d.slug)} name={d.name} />

          <section aria-labelledby="spec-h" className="grid gap-6 md:grid-cols-[1fr_16rem]">
            <div>
              <h2 id="spec-h" className="text-lg font-semibold">Technical specifications</h2>
              <dl className="card mt-4 divide-y divide-border text-sm">
                {specs.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[11rem_1fr] gap-3 px-4 py-2.5">
                    <dt className="text-muted">{k}</dt>
                    <dd className="font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              {d.keyFeatures.length > 0 && <h2 className="text-lg font-semibold">Key features</h2>}
              <ul className="mt-4 space-y-2.5 text-sm">
                {d.keyFeatures.map((f) => (
                  <li key={f} className="flex gap-2.5">
                    <span className="mt-1.5 size-2 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
              {d.applications.length > 0 && <h2 className="mt-6 text-lg font-semibold">Applications</h2>}
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {d.applications.map((a) => (
                  <li key={a} className="rounded-full bg-surface-2 px-2.5 py-1 text-xs font-medium">{APPLICATION_LABEL[a]}</li>
                ))}
              </ul>
            </div>
          </section>

          <section aria-labelledby="proj-h" id="projects" className="scroll-mt-24">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 id="proj-h" className="text-lg font-semibold">Projects using {d.name}</h2>
              {projects.length > 0 && <Link href={`/map?family=${d.family}`} className="link text-sm">View on map</Link>}
            </div>
            <div className="mt-4">
              <ProjectTable projects={projects} showCountry />
            </div>
          </section>

          <section aria-labelledby="lic-h">
            <h2 id="lic-h" className="text-lg font-semibold">Licensing & design reviews</h2>
            <div className="mt-4">
              <RegulatoryList actions={actions} show="project" />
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

          {updates.length > 0 && (
            <section aria-labelledby="upd-h">
              <h2 id="upd-h" className="text-lg font-semibold">Updates</h2>
              <div className="mt-4">
                <UpdateList updates={updates} />
              </div>
            </section>
          )}

          {comparisonsFor(d.slug).length > 0 && (
            <section aria-labelledby="versus-h">
              <h2 id="versus-h" className="text-xl font-semibold tracking-tight">Compare with other designs</h2>
              <ul className="mt-3 flex flex-wrap gap-2 text-sm">
                {comparisonsFor(d.slug).map((c) => (
                  <li key={c.slug}>
                    <Link href={`/compare-smr-designs/${c.slug}`} className="card block px-3 py-2 hover:border-brand-teal">{c.names[0]} vs {c.names[1]}</Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <RelatedNews by="designs" value={d.slug} />

          <RecordDetails text={d.recordNotes} provenance={d.provenance} />

          <section aria-labelledby="src-h">
            <h2 id="src-h" className="text-lg font-semibold">Sources & provenance</h2>
            <div className="card mt-4 space-y-4 p-5">
              <Attribution provenance={d.provenance} />
              <SourceList sources={d.provenance.sources} />
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <VesselFigure d={d} />
          <div className="card p-5">
            <h2 className="text-sm font-semibold">Developer</h2>
            {vendors.length === 0 && <p className="mt-2 text-sm text-muted">Not recorded</p>}
            <ul className="mt-3 space-y-2">
              {vendors.map((v) => (
                <li key={v.slug}>
                  <Link href={`/companies/${v.slug}`} className="flex items-center gap-3 rounded-lg p-1 hover:bg-surface-2/60">
                    <OrgAvatar company={v} />
                    <span className="text-sm font-medium">{v.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-2 border-t border-border pt-3 text-xs text-muted">
              {d.arisUrl && (
                <a href={d.arisUrl} target="_blank" rel="noopener" className="link inline-flex items-center gap-1">
                  IAEA ARIS entry <ExternalLink className="size-3" aria-hidden />
                </a>
              )}
              <p className="flex items-center gap-2">
                <FileCheck2 className="size-4 text-brand-emerald" aria-hidden /> Last verified {d.provenance.lastVerified}
              </p>
            </div>
          </div>
          {siblings.length > 0 && (
            <div className="card p-5">
              <h2 className="text-sm font-semibold">Other {fam.label} designs</h2>
              <ul className="mt-3 divide-y divide-border">
                {siblings.map(({ d: s }) => (
                  <li key={s.slug}>
                    <Link href={`/designs/${s.slug}`} className="flex items-center justify-between gap-3 py-2 text-sm hover:text-link">
                      {s.name}
                      <span className="shrink-0 text-xs text-muted tabular-nums">{s.moduleMWe != null ? `${s.moduleMWe} MWe` : "—"}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              {siblingsAll.length > siblings.length && (
                <Link href={`/designs?family=${d.family}`} className="link mt-2 block text-xs">All {siblingsAll.length + 1} {fam.label} designs</Link>
              )}
            </div>
          )}
          <CiteShare title={`${d.name} (${fam.label} design)`} path={`/designs/${d.slug}`} updated={d.provenance.lastVerified} />
        </aside>
      </div>
    </article>
  );
}
