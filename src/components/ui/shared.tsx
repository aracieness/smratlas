import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { FAMILIES, KPI_GROUPS, STAGES } from "@/data/taxonomy";
import { getDesign } from "@/lib/data";
import { CATEGORY_META } from "@/lib/categories";
import { formatDate } from "@/lib/rows-core";
import { StageBadge } from "./StageBadge";
import type { Company, Project, StageMeta, Update } from "@/types/smr";

/** Initials avatar for organizations (keeps short acronyms like "GVH", "CNNC" intact). */
export function OrgAvatar({ company, size = "md" }: { company: Company; size?: "md" | "lg" }) {
  const label = company.shortName ?? company.name;
  const initials = /^[A-Z0-9-]{2,5}$/.test(label)
    ? label
    : label
        .split(/[\s-]+/)
        .filter((w) => !["of", "and", "the", "de"].includes(w.toLowerCase()))
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--brand-indigo)_14%,transparent)] font-bold text-foreground ${
        size === "lg" ? "size-16 text-lg" : "size-11 text-sm"
      }`}
      aria-hidden
    >
      {initials}
    </span>
  );
}

/** Segmented bar: projects per stage group. */
export function StageBar({ byGroup, total }: { byGroup: Partial<Record<StageMeta["kpiGroup"], number>>; total: number }) {
  if (!total) return <div className="h-2 rounded-full bg-surface-2" />;
  return (
    <div className="flex h-2 gap-0.5 overflow-hidden rounded-full" role="img" aria-label={KPI_GROUPS.filter((g) => byGroup[g.id]).map((g) => `${g.label}: ${byGroup[g.id]}`).join(", ")}>
      {KPI_GROUPS.map((g) =>
        byGroup[g.id] ? <span key={g.id} style={{ width: `${(byGroup[g.id]! / total) * 100}%`, backgroundColor: g.color }} title={`${g.label}: ${byGroup[g.id]}`} /> : null,
      )}
    </div>
  );
}

/** Compact project table used on company and country pages. */
export function ProjectTable({ projects, showCountry = false }: { projects: Project[]; showCountry?: boolean }) {
  if (!projects.length) return <p className="card p-6 text-sm text-muted">No tracked projects yet.</p>;
  const rank = Object.fromEntries(KPI_GROUPS.map((g, i) => [g.id, i]));
  const sorted = [...projects].sort((a, b) => rank[STAGES[a.stage].kpiGroup] - rank[STAGES[b.stage].kpiGroup] || (b.capacityMWe ?? -1) - (a.capacityMWe ?? -1));
  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="border-b border-border bg-surface-2 text-xs text-muted">
          <tr>
            <th scope="col" className="px-4 py-3 text-left font-medium">Project</th>
            <th scope="col" className="px-4 py-3 text-left font-medium">Stage</th>
            <th scope="col" className="px-4 py-3 text-left font-medium">Design</th>
            <th scope="col" className="px-4 py-3 text-right font-medium">MWe</th>
            <th scope="col" className="px-4 py-3 text-right font-medium">Operation</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {sorted.map((p) => {
            const d = p.designSlug ? getDesign(p.designSlug) : undefined;
            return (
              <tr key={p.slug} className="hover:bg-surface-2/60">
                <td className="px-4 py-3">
                  <Link href={`/projects/${p.slug}`} className="font-medium hover:text-link">{p.name}</Link>
                  <div className="text-xs text-muted">{p.site}{showCountry ? ` · ${p.countryCode}` : p.region ? `, ${p.region}` : ""}</div>
                </td>
                <td className="px-4 py-3"><StageBadge stage={p.stage} /></td>
                <td className="px-4 py-3">
                  {d ? <Link href={`/designs/${d.slug}`} className="hover:text-link">{d.name}</Link> : <span className="text-muted">Not recorded</span>}
                  {d && <span className="ml-1.5 font-mono text-[10px] text-muted">{FAMILIES[d.family].label}</span>}
                </td>
                <td className="px-4 py-3 text-right font-medium tabular-nums">{p.capacityMWe != null ? p.capacityMWe.toLocaleString("en-US") : "—"}{p.capacityMWe != null && p.capacityScope === "module" ? <span className="block text-[10px] font-normal text-muted">per module</span> : null}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap text-muted tabular-nums">{formatDate(p.commercialOperation)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Vertical list of dated updates with category dot and source link. */
export function UpdateList({ updates, empty = "No updates yet." }: { updates: Update[]; empty?: string }) {
  if (!updates.length) return <p className="card p-6 text-sm text-muted">{empty}</p>;
  return (
    <ul className="card divide-y divide-border">
      {updates.map((u) => {
        const cat = CATEGORY_META[u.category];
        return (
          <li key={u.slug} id={u.slug} className="flex scroll-mt-28 gap-3 p-4">
            <span className="mt-1.5 size-2.5 shrink-0 rounded-full" style={{ backgroundColor: cat.color }} aria-hidden />
            <div className="min-w-0">
              <p className="text-xs text-muted">
                <time dateTime={u.date}>{formatDate(u.date)}</time> · {cat.label}
              </p>
              <p className="font-medium">{u.title}</p>
              <p className="mt-0.5 text-sm text-muted">{u.summary}</p>
              <a href={u.source.url} target="_blank" rel="noopener" className="link mt-1 inline-flex items-center gap-1 text-xs">
                {u.source.publisher} <ExternalLink className="size-3" aria-hidden />
              </a>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Labeled fact grid. */
export function Facts({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {items.map(([k, v]) => (
        <div key={k} className="card p-4">
          <dt className="text-xs font-medium text-muted">{k}</dt>
          <dd className="mt-1 text-xl font-semibold tracking-tight">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export const ROLE_LABEL: Record<string, string> = {
  vendor: "Technology vendor",
  owner: "Owner",
  operator: "Operator",
  utility: "Utility",
  offtaker: "Offtaker",
  epc: "EPC",
  "fuel-supplier": "Fuel supplier",
  investor: "Investor",
  research: "Research",
  "government-agency": "Government agency",
  "reactor-developer": "Reactor developer",
  customer: "Customer",
  "project-proposer": "Project proposer",
  manufacturer: "Manufacturer",
  "industrial-host": "Industrial host",
  contractor: "Contractor",
  other: "Other role",
};

export const OWNERSHIP_LABEL: Record<Company["ownership"], string> = {
  "public-listed": "Publicly listed",
  private: "Private",
  "state-owned": "State-owned",
  government: "Government",
  cooperative: "Cooperative / joint agency",
  unknown: "Not recorded",
};
