import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink, Gavel, Handshake, Landmark, ScrollText } from "lucide-react";
import { DATASET_LAST_UPDATED } from "@/data";
import { getCountryByCode, getCountrySummaries, getPolicies, getProgrammes, getRegulatoryActions, policyDate } from "@/lib/data";
import { instrumentLabel, POLICY_CATEGORY_COLOR, policyCategoryLabel, statusLabel } from "@/lib/labels";
import { formatDate } from "@/lib/rows-core";
import { PageHeader } from "@/components/ui/PageHeader";
import { StageBar } from "@/components/ui/shared";
import { FilterableList, type ListItem } from "@/components/ui/FilterableList";

export const metadata: Metadata = {
  title: "SMR Policy & Regulation — Laws, Rules, Funding and Regulators",
  description:
    "Laws, rules, executive orders, funding programmes and regulatory guidance relevant to small modular reactors, plus national regulators and licensing activity by country.",
  alternates: { canonical: "/policy" },
};

/** "US-TX" → "Texas (US)" style label; falls back to the code. */
function jurisdictionLabel(j: string) {
  if (j === "EU") return "European Union";
  const [cc, sub] = j.split("-");
  const country = getCountryByCode(cc)?.name ?? cc;
  return sub ? `${country} · ${sub}` : country;
}

export default function PolicyPage() {
  const policies = getPolicies();
  const summaries = getCountrySummaries().filter((s) => s.country.regulator || s.country.policySummary);
  const nActions = getRegulatoryActions().length;
  const nProgrammes = getProgrammes().length;
  const cats = [...new Set(policies.map((p) => p.category))];
  const countryOpts: Record<string, { label: string }> = {};

  const items: ListItem[] = policies.map((p) => {
    const cc = p.jurisdiction.slice(0, 2);
    countryOpts[cc] = { label: cc === "EU" ? "European Union" : (getCountryByCode(cc)?.name ?? cc) };
    const d = policyDate(p);
    return {
      id: p.slug,
      href: `/policy/${p.slug}`,
      title: p.name,
      kicker: `${jurisdictionLabel(p.jurisdiction)} · ${instrumentLabel(p.instrumentType)}${d ? ` · ${formatDate(d)}` : ""}`,
      badge: { label: policyCategoryLabel(p.category), color: POLICY_CATEGORY_COLOR[p.category] ?? "var(--brand-indigo)" },
      meta: `${p.issuingAuthority} · ${statusLabel(p.status)}`,
      summary: p.summary,
      sort: d,
      color: POLICY_CATEGORY_COLOR[p.category],
      facets: { category: [p.category], country: [cc], instrument: [p.instrumentType], status: [p.status] },
    };
  });

  const stat = (label: string, n: number, color: string) => (
    <li className="card p-4">
      <span className="block h-1 w-8 rounded-full" style={{ backgroundColor: color }} aria-hidden />
      <p className="mt-2 text-2xl font-semibold tabular-nums">{n}</p>
      <p className="text-xs text-muted">{label}</p>
    </li>
  );

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6">
      <PageHeader
        kicker="Policy & regulation"
        title="SMR policy and regulation"
        description="Laws, rules, orders, funding programmes and guidance that shape SMR deployment — each with its legal scope, status and what it does not establish."
        updated={DATASET_LAST_UPDATED}
      />

      <ul className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {stat("Policy instruments", policies.length, "var(--brand-indigo)")}
        {cats.map((c) => stat(policyCategoryLabel(c), policies.filter((p) => p.category === c).length, POLICY_CATEGORY_COLOR[c] ?? "var(--brand-indigo)")).slice(0, 4)}
      </ul>

      <div className="grid gap-4 md:grid-cols-2">
        <Link href="/licensing" className="group card flex items-center gap-4 p-5 hover:border-brand-teal">
          <Gavel className="size-8 text-brand-blue dark:text-brand-sky" aria-hidden />
          <div className="flex-1">
            <p className="font-semibold group-hover:text-link">Licensing & permissions</p>
            <p className="text-sm text-muted">{nActions} regulatory actions: design reviews, site and construction permits, operating licences.</p>
          </div>
          <ArrowRight className="size-4 text-muted" aria-hidden />
        </Link>
        <Link href="/agreements" className="group card flex items-center gap-4 p-5 hover:border-brand-teal">
          <Handshake className="size-8 text-brand-teal" aria-hidden />
          <div className="flex-1">
            <p className="font-semibold group-hover:text-link">Agreements & programmes</p>
            <p className="text-sm text-muted">{nProgrammes} MoUs, studies, national plans and government programmes.</p>
          </div>
          <ArrowRight className="size-4 text-muted" aria-hidden />
        </Link>
      </div>

      <section aria-labelledby="pol-h">
        <h2 id="pol-h" className="mb-4 flex items-center gap-2 text-xl font-semibold tracking-tight">
          <ScrollText className="size-5 text-brand-indigo" aria-hidden /> Policy instruments
        </h2>
        <FilterableList
          items={items}
          noun="policies"
          placeholder="Search laws, rules, programmes, authorities…"
          facets={[
            { id: "category", label: "Category", options: Object.fromEntries(cats.map((c) => [c, { label: policyCategoryLabel(c), color: POLICY_CATEGORY_COLOR[c] }])) },
            { id: "country", label: "Jurisdiction", options: countryOpts, top: 10 },
            { id: "instrument", label: "Instrument", options: Object.fromEntries([...new Set(policies.map((p) => p.instrumentType))].map((i) => [i, { label: instrumentLabel(i) }])), top: 8 },
            { id: "status", label: "Status", options: Object.fromEntries([...new Set(policies.map((p) => p.status))].map((s) => [s, { label: statusLabel(s) }])) },
          ]}
        />
      </section>

      <section aria-labelledby="nat-h">
        <h2 id="nat-h" className="mb-4 flex items-center gap-2 text-xl font-semibold tracking-tight">
          <Landmark className="size-5 text-brand-indigo" aria-hidden /> Regulators & national frameworks
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {summaries.map(({ country: c, projects, byGroup }) => (
            <article key={c.code} id={c.slug} className="card flex scroll-mt-24 flex-col p-5">
              <header className="flex items-start justify-between gap-3">
                <div className="flex shrink-0 items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-lg bg-surface-2 font-mono text-sm font-bold">{c.code}</span>
                  <div>
                    <h3 className="font-semibold">
                      <Link href={`/countries/${c.slug}`} className="hover:text-link">{c.name}</Link>
                    </h3>
                    <p className="text-xs text-muted">{c.region}</p>
                  </div>
                </div>
                {c.regulator && (
                  c.regulator.url ? (
                    <a href={c.regulator.url} target="_blank" rel="noopener" className="inline-flex min-w-0 items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--brand-indigo)_12%,transparent)] px-2.5 py-1 text-xs font-semibold hover:text-link" title={c.regulator.name}>
                      <span className="truncate">{c.regulator.acronym}</span> <ExternalLink className="size-3 shrink-0" aria-hidden />
                    </a>
                  ) : (
                    <span className="min-w-0 truncate rounded-full bg-[color-mix(in_srgb,var(--brand-indigo)_12%,transparent)] px-2.5 py-1 text-xs font-semibold" title={c.regulator.name}>{c.regulator.acronym}</span>
                  )
                )}
              </header>
              {c.policySummary && <p className="mt-4 line-clamp-5 text-sm leading-relaxed text-foreground/90">{c.policySummary}</p>}
              <div className="mt-auto pt-4">
                <div className="flex items-center justify-between text-xs text-muted">
                  <span className="truncate">{c.regulator?.name ?? "Regulator not recorded"}</span>
                  <span className="shrink-0 tabular-nums">{projects.length} projects</span>
                </div>
                <div className="mt-2">
                  <StageBar byGroup={byGroup} total={projects.length} />
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
