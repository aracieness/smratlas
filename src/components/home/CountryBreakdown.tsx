import Link from "next/link";
import { STAGES } from "@/data";
import { getCountries, getProjectsByCountry } from "@/lib/data";

/** Stacked bar per country: one segment per project, colored by stage. */
export function CountryBreakdown() {
  const rows = getCountries()
    .map((c) => ({ country: c, projects: getProjectsByCountry(c.code) }))
    .filter((r) => r.projects.length > 0)
    .sort((a, b) => b.projects.length - a.projects.length || a.country.name.localeCompare(b.country.name));
  const max = Math.max(...rows.map((r) => r.projects.length));

  return (
    <figure className="card p-6">
      <figcaption className="mb-5 flex items-baseline justify-between">
        <span className="font-semibold">Projects by country</span>
        <span className="text-xs text-muted">Segment = project, colored by stage</span>
      </figcaption>
      <ul className="space-y-3">
        {rows.map(({ country, projects }) => (
          <li key={country.code}>
            <Link href={`/countries/${country.slug}`} className="group grid grid-cols-[8.5rem_1fr_1.5rem] items-center gap-3 text-sm">
              <span className="flex items-center gap-2 truncate text-muted group-hover:text-link">
                <span className="rounded border border-border px-1 font-mono text-[10px]">{country.code}</span>
                {country.name}
              </span>
              <span className="flex h-3 gap-0.5" style={{ width: `${(projects.length / max) * 100}%` }}>
                {projects.map((p) => (
                  <span
                    key={p.slug}
                    title={`${p.shortName} — ${STAGES[p.stage].label}`}
                    className="h-full flex-1 rounded-sm first:rounded-l-full last:rounded-r-full"
                    style={{ backgroundColor: STAGES[p.stage].color }}
                  />
                ))}
              </span>
              <span className="text-right font-medium tabular-nums">{projects.length}</span>
            </Link>
          </li>
        ))}
      </ul>
    </figure>
  );
}
