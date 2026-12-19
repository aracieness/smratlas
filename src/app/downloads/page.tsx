import type { Metadata } from "next";
import Link from "next/link";
import { Braces, Download, FileSpreadsheet, Globe2, Rss, ShieldCheck } from "lucide-react";
import { DATASET_LAST_UPDATED, SMRMAP_META, SOURCE_RECORDS } from "@/data";
import { getCompanies, getCountries, getDesigns, getDevelopments, getPolicies, getProgrammes, getProjects, getRegulatoryActions, getUpdates } from "@/lib/data";
import { PageHeader } from "@/components/ui/PageHeader";
import { CiteShare } from "@/components/ui/CiteShare";

export const metadata: Metadata = {
  title: "Download SMR Data — CSV, JSON, GeoJSON (CC BY 4.0)",
  description:
    "Free downloads of the SMR Atlas dataset: small modular reactor projects, designs, companies, countries and updates as CSV, JSON and GeoJSON under CC BY 4.0.",
  alternates: { canonical: "/downloads" },
};

const DICTIONARY: [string, string][] = [
  ["slug", "Stable identifier; also the page URL path"],
  ["name", "Project name"],
  ["stage", "Operating, Commissioning, Under construction, Licensing, Siting, Announced, Suspended, Canceled, Deferred"],
  ["country / region / site", "Location as text"],
  ["latitude / longitude", "WGS84 decimal degrees, site level (not exact reactor position)"],
  ["design / family / coolant", "Reactor design and its classification"],
  ["units", "Number of reactor modules planned or built; blank when not recorded"],
  ["capacity_mwe", "Electrical capacity as stated by the source (MWe); blank when not recorded"],
  ["capacity_basis", "net, gross, nameplate, thermal-only or unknown — as stated by the source"],
  ["capacity_scope", "plant (whole project), module (per module) or unit — never multiplied by SMR Atlas"],
  ["design_class / confidence", "smr or microreactor; source-assessed confidence of the record"],
  ["construction_start / commercial_operation", "ISO date at day, month, quarter (2026-Q3), year or decade (2030s) precision. Future dates are targets"],
  ["owners / vendors", "Semicolon-separated organization names"],
  ["last_verified", "Date the record was last checked against sources"],
  ["url", "Canonical SMR Atlas page"],
];

export default function DownloadsPage() {
  const files = [
    { href: "/data/projects.csv", label: "Projects", format: "CSV", icon: FileSpreadsheet, color: "var(--brand-emerald)", count: getProjects().length, note: "One row per project; opens in Excel, Sheets, R, pandas.", download: true },
    { href: "/data/projects.json", label: "Projects", format: "JSON", icon: Braces, color: "var(--brand-blue)", count: getProjects().length, note: "Full records incl. milestones, companies, sources." },
    { href: "/data/projects.geojson", label: "Project locations", format: "GeoJSON", icon: Globe2, color: "var(--brand-teal)", count: getProjects().length, note: "Points for QGIS, ArcGIS, Mapbox, Leaflet.", download: true },
    { href: "/data/designs.json", label: "Designs", format: "JSON", icon: Braces, color: "var(--brand-indigo)", count: getDesigns().length, note: "Specs, family, coolant, fuel, vessel dimensions." },
    { href: "/data/companies.json", label: "Companies", format: "JSON", icon: Braces, color: "var(--brand-amber)", count: getCompanies().length, note: "Vendors, owners, utilities and agencies." },
    { href: "/data/countries.json", label: "Countries", format: "JSON", icon: Braces, color: "var(--brand-sky)", count: getCountries().length, note: "Regulators and policy summaries." },
    { href: "/data/updates.json", label: "Updates", format: "JSON", icon: Braces, color: "var(--brand-coral)", count: getUpdates().length, note: "Curated, dated, sourced update entries." },
    { href: "/data/developments.json", label: "Project developments", format: "JSON", icon: Braces, color: "var(--brand-sky)", count: getDevelopments().length, note: "Dated events per project, achieved and targeted." },
    { href: "/data/licensing.json", label: "Licensing actions", format: "JSON", icon: Braces, color: "var(--stage-licensing)", count: getRegulatoryActions().length, note: "Design reviews, permits and licences with status." },
    { href: "/data/policies.json", label: "Policies", format: "JSON", icon: Braces, color: "var(--brand-indigo)", count: getPolicies().length, note: "Laws, rules, orders, funding and guidance." },
    { href: "/data/agreements.json", label: "Agreements & programmes", format: "JSON", icon: Braces, color: "var(--brand-teal)", count: getProgrammes().length, note: "MoUs, studies, national plans, selections." },
    { href: "/data/sources.json", label: "Sources", format: "JSON", icon: Braces, color: "var(--muted)", count: SOURCE_RECORDS.length, note: "Every cited document with publisher and class." },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader
        kicker="Open data"
        title="Downloads"
        description="The full SMR Atlas dataset — projects, designs, organizations, licensing, policy, agreements, developments and sources — free to reuse with attribution."
        updated={DATASET_LAST_UPDATED}
      />

      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0 space-y-10">
          <section aria-labelledby="files-h">
            <h2 id="files-h" className="sr-only">Files</h2>
            <ul className="grid gap-4 sm:grid-cols-2">
              {files.map((f) => (
                <li key={f.href}>
                  <a
                    href={f.href}
                    {...(f.download ? { download: "" } : { target: "_blank", rel: "noopener" })}
                    className="group card flex h-full items-start gap-4 p-5 transition-all hover:-translate-y-0.5 hover:border-brand-teal"
                  >
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: `color-mix(in srgb, ${f.color} 15%, transparent)` }}>
                      <f.icon className="size-5" style={{ color: f.color }} aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="font-semibold group-hover:text-link">{f.label}</span>
                        <span className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] font-semibold">{f.format}</span>
                        <span className="ml-auto text-xs text-muted tabular-nums">{f.count} records</span>
                      </span>
                      <span className="mt-1 block text-sm text-muted">{f.note}</span>
                      <span className="mt-2 block font-mono text-xs text-muted">{f.href}</span>
                    </span>
                    <Download className="size-4 shrink-0 text-muted group-hover:text-link" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted">
              Filtered exports: use <strong className="text-foreground">CSV</strong> on the <Link href="/projects" className="link">projects database</Link>, the <Link href="/map" className="link">map</Link> or a <Link href="/projects/compare" className="link">comparison</Link>. Updates are also available as an{" "}
              <a href="/rss.xml" className="link inline-flex items-center gap-1"><Rss className="size-3.5" aria-hidden />RSS feed</a>.
            </p>
          </section>

          <section aria-labelledby="dict-h">
            <h2 id="dict-h" className="text-lg font-semibold">Projects CSV — data dictionary</h2>
            <div className="card mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-surface-2 text-xs text-muted">
                  <tr>
                    <th scope="col" className="px-4 py-2.5 text-left font-medium">Column</th>
                    <th scope="col" className="px-4 py-2.5 text-left font-medium">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {DICTIONARY.map(([k, v]) => (
                    <tr key={k}>
                      <td className="px-4 py-2.5 font-mono text-xs whitespace-nowrap">{k}</td>
                      <td className="px-4 py-2.5 text-muted">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="method-h" className="space-y-2 text-sm leading-relaxed text-foreground/90">
            <h2 id="method-h" className="text-lg font-semibold text-foreground">Methodology</h2>
            <p>
              Records are compiled from primary sources — national regulators, IAEA ARIS and PRIS, utility and vendor announcements — and from reputable trade press. Each record lists its sources and a last-verified date.
            </p>
            <p>
              Capacities are reported exactly as the sources state them, with their basis (net, gross, nameplate) and scope (plant, module or unit). Totals on this site sum only plant-level figures and single-module projects, so they are a recorded lower bound — per-module ratings are never multiplied out. Unknown values are left blank and shown as “Not recorded”; nothing is estimated. Future dates are announced targets, not forecasts. Vessel dimensions are public approximations for illustration only.
            </p>
            <p>
              Since December 2026 the database integrates the{" "}
              <a href="https://smrmap.com/" target="_blank" rel="noopener" className="link">SMRMap</a> open dataset ({SMRMAP_META.license}, build {SMRMAP_META.buildDate}): projects, designs, organizations, licensing actions, policies, agreements, dated developments and {SOURCE_RECORDS.length.toLocaleString("en-US")} sources. Records present in both are merged without duplication; every record shows its origin, last review date, confidence and a link to the SMRMap record. SMRMap’s inclusion rule: {SMRMAP_META.smrInclusion.split(". ")[0]}.
            </p>
            <p>
              Images are shown only when their license allows reuse, with author, source and license next to each image. Where no licensed image exists, a schematic is drawn instead.
            </p>
          </section>
        </div>

        <aside className="space-y-6">
          <div className="card p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <ShieldCheck className="size-4 text-brand-emerald" aria-hidden /> License
            </h2>
            <p className="mt-2 text-sm">
              Licensed under{" "}
              <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="license noopener" className="link font-medium">Creative Commons Attribution 4.0 (CC BY 4.0)</a>.
            </p>
            <p className="mt-2 text-sm text-muted">You may share and adapt the data for any purpose, including commercially, provided you credit SMR Atlas and link to the source.</p>
          </div>
          <div id="license" className="card scroll-mt-24 p-5">
            <h2 className="text-sm font-semibold">Third-party data & attribution</h2>
            <p className="mt-2 text-sm">
              Includes data from{" "}
              <a href="https://smrmap.com/" target="_blank" rel="noopener" className="link font-medium">SMRMap</a> — “{SMRMAP_META.datasetName}”, build {SMRMAP_META.buildDate},{" "}
              <a href={SMRMAP_META.licenseUrl} target="_blank" rel="license noopener" className="link">{SMRMAP_META.license}</a>. Changes: records merged with SMR Atlas curation, values normalized, summaries shortened.
            </p>
            <details className="mt-3 text-xs text-muted">
              <summary className="cursor-pointer font-medium text-foreground">Upstream notices ({SMRMAP_META.attribution.length})</summary>
              <ul className="mt-2 list-disc space-y-2 pl-4">
                {SMRMAP_META.attribution.map((a) => (
                  <li key={a.slice(0, 40)}>{a}</li>
                ))}
              </ul>
            </details>
          </div>
          <div id="cite" className="scroll-mt-24">
            <CiteShare title="SMR Atlas: Global Small Modular Reactor Dataset" path="/downloads" updated={DATASET_LAST_UPDATED} />
          </div>
        </aside>
      </div>
    </div>
  );
}
