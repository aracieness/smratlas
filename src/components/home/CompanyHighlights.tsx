import Link from "next/link";
import { getCompanies, getCountryByCode, getDesignsByCompany, getProjectsByCompany, plantMWe } from "@/lib/data";
import { STAGES } from "@/data";

/** Technology vendors ranked by number of tracked projects using their designs. */
export function CompanyHighlights({ limit = 9 }: { limit?: number }) {
  const vendors = getCompanies()
    .filter((c) => c.roles.includes("vendor"))
    .map((c) => ({ company: c, designs: getDesignsByCompany(c.slug), projects: getProjectsByCompany(c.slug) }))
    .filter((v) => v.designs.length > 0)
    .map((v) => ({ ...v, mwe: v.projects.reduce((n, p) => n + (plantMWe(p) ?? 0), 0) }))
    // More projects first; ties broken by pipeline capacity.
    .sort((a, b) => b.projects.length - a.projects.length || b.mwe - a.mwe)
    .slice(0, limit);

  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {vendors.map(({ company, designs, projects }) => {
        const country = getCountryByCode(company.countryCode);
        const label = company.shortName ?? company.name;
        const initials = /^[A-Z0-9-]{2,5}$/.test(label)
          ? label
          : label
              .split(/[\s-]+/)
              .filter((w) => !["of", "and", "the"].includes(w.toLowerCase()))
              .map((w) => w[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();
        return (
          <li key={company.slug}>
            <Link href={`/companies/${company.slug}`} className="group card flex h-full gap-4 p-4 transition-all hover:-translate-y-0.5 hover:border-brand-indigo">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--brand-indigo)_14%,transparent)] text-sm font-bold text-foreground">
                {initials}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="truncate text-sm font-semibold group-hover:text-link">{company.shortName ?? company.name}</h3>
                  <span className="rounded border border-border px-1 font-mono text-[10px] text-muted" title={country?.name}>{company.countryCode}</span>
                </div>
                <p className="truncate text-xs text-muted">{designs.map((d) => d.name).join(" · ")}</p>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  {projects.map((p) => (
                    <span
                      key={p.slug}
                      title={`${p.shortName} — ${STAGES[p.stage].label}`}
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: STAGES[p.stage].color }}
                    />
                  ))}
                  <span className="ml-1 text-xs text-muted">
                    {projects.length} {projects.length === 1 ? "project" : "projects"}
                  </span>
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
