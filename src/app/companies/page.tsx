import type { Metadata } from "next";
import Link from "next/link";
import { DATASET_LAST_UPDATED, STAGES } from "@/data";
import { getCompanies, getCountryByCode, getDesignsByCompany, getProjectsByCompany } from "@/lib/data";
import { PageHeader } from "@/components/ui/PageHeader";
import { OrgAvatar, OWNERSHIP_LABEL } from "@/components/ui/shared";
import type { Company } from "@/types/smr";

export const metadata: Metadata = {
  title: { absolute: "Small Modular Reactor Companies: SMR Vendors & Utilities" },
  description:
    "Directory of small modular reactor technology vendors, utilities, owners and government agencies, with their designs and projects worldwide.",
  alternates: { canonical: "/companies" },
};

const GROUPS: { id: string; title: string; description: string; match: (c: Company) => boolean }[] = [
  { id: "vendors", title: "Technology vendors", description: "Companies and institutes that design SMRs.", match: (c) => c.roles.includes("vendor") },
  {
    id: "owners",
    title: "Owners, utilities & operators",
    description: "Organizations that will own, operate or buy power from SMR plants.",
    match: (c) => !c.roles.includes("vendor") && c.roles.some((r) => ["owner", "utility", "operator", "offtaker"].includes(r)),
  },
  { id: "other", title: "Agencies & other organizations", description: "Government bodies, investors and research organizations.", match: () => true },
];

export default function CompaniesPage() {
  const all = getCompanies();
  const seen = new Set<string>();
  const groups = GROUPS.map((g) => {
    const items = all
      .filter((c) => !seen.has(c.slug) && g.match(c))
      .map((c) => ({ company: c, projects: getProjectsByCompany(c.slug), designs: getDesignsByCompany(c.slug) }))
      .sort((a, b) => b.projects.length - a.projects.length || a.company.name.localeCompare(b.company.name));
    items.forEach((i) => seen.add(i.company.slug));
    return { ...g, items };
  }).filter((g) => g.items.length);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader
        kicker="Directory"
        title="Small modular reactor companies"
        description={`${all.length} companies and organizations behind small modular reactors: technology vendors, utilities, investors and agencies, with their designs and projects.`}
        updated={DATASET_LAST_UPDATED}
        actions={
          <nav aria-label="Jump to group" className="flex flex-wrap gap-1.5">
            {groups.map((g) => (
              <a key={g.id} href={`#${g.id}`} className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted hover:border-brand-teal hover:text-foreground">
                {g.title.split(/[ ,]/)[0]} <span className="tabular-nums">{g.items.length}</span>
              </a>
            ))}
          </nav>
        }
      />

      <div className="space-y-12">
        {groups.map((g) => (
          <section key={g.id} id={g.id} aria-labelledby={`${g.id}-h`} className="scroll-mt-24">
            <h2 id={`${g.id}-h`} className="text-xl font-semibold tracking-tight">{g.title}</h2>
            <p className="mt-1 mb-4 text-sm text-muted">{g.description}</p>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map(({ company: c, projects, designs }) => (
                <li key={c.slug}>
                  <Link href={`/companies/${c.slug}`} className="group card flex h-full flex-col p-5 transition-all hover:-translate-y-0.5 hover:border-brand-indigo">
                    <div className="flex items-start gap-3">
                      <OrgAvatar company={c} />
                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold leading-snug group-hover:text-link">{c.name}</h3>
                        <p className="mt-0.5 text-xs text-muted">
                          <span className="mr-1 rounded border border-border px-1 font-mono text-[10px]">{c.countryCode}</span>
                          {getCountryByCode(c.countryCode)?.name ?? "Country not recorded"} · {OWNERSHIP_LABEL[c.ownership]}
                          {c.tickers?.length ? ` · ${c.tickers.join(", ")}` : ""}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 line-clamp-3 text-sm text-foreground/85">{c.summary}</p>
                    <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-3 text-xs text-muted">
                      {designs.length > 0 && <span>{designs.map((d) => d.name).join(", ")}</span>}
                      <span className="ml-auto flex flex-wrap items-center gap-1.5">
                        {projects.map((p) => (
                          <span key={p.slug} className="size-2.5 rounded-full" style={{ backgroundColor: STAGES[p.stage].color }} title={`${p.shortName} — ${STAGES[p.stage].label}`} />
                        ))}
                        <span className="ml-0.5 tabular-nums">{projects.length} {projects.length === 1 ? "project" : "projects"}</span>
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
