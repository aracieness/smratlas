import type { Metadata } from "next";
import { DATASET_LAST_UPDATED } from "@/data";
import { getCompany, getCountryByCode, getDesign, getProgrammes } from "@/lib/data";
import { formatDated, PROGRAMME_TYPE_COLOR, programmeTypeLabel, statusLabel } from "@/lib/labels";
import { PageHeader } from "@/components/ui/PageHeader";
import { FilterableList, type ListItem } from "@/components/ui/FilterableList";

export const metadata: Metadata = {
  title: "SMR Agreements & Programmes — MoUs, Studies, National Plans",
  description:
    "Cooperation agreements, MoUs, feasibility and siting studies, customer and fleet agreements, government programmes and national plans for small modular reactors, each with its sources.",
  alternates: { canonical: "/agreements" },
};

export default function AgreementsPage() {
  const programmes = getProgrammes();
  const types = [...new Set(programmes.map((g) => g.programmeType))];
  const countryOpts: Record<string, { label: string }> = {};
  const items: ListItem[] = programmes.map((g) => {
    const countries = g.countryCodes.map((c) => {
      const name = getCountryByCode(c)?.name ?? c;
      countryOpts[c] = { label: name };
      return name;
    });
    const orgs = g.participants.map((x) => getCompany(x.companySlug)?.shortName ?? getCompany(x.companySlug)?.name ?? x.companySlug);
    const designs = [...g.designSlugs.map((s) => getDesign(s)?.name ?? s), ...(g.designNames ?? [])];
    return {
      id: g.slug,
      href: `/agreements/${g.slug}`,
      title: g.name,
      kicker: `${formatDated(g.announced)} · ${countries.join(", ") || "International"}`,
      badge: { label: programmeTypeLabel(g.programmeType), color: PROGRAMME_TYPE_COLOR[g.programmeType] ?? "var(--brand-teal)" },
      meta: [orgs.slice(0, 4).join(", ") + (orgs.length > 4 ? ` +${orgs.length - 4}` : ""), designs.length ? `Designs: ${designs.join(", ")}` : ""].filter(Boolean).join(" · "),
      summary: g.summary,
      sort: g.announced?.date,
      color: PROGRAMME_TYPE_COLOR[g.programmeType],
      facets: {
        type: [g.programmeType],
        status: [g.status],
        country: g.countryCodes,
        year: g.announced ? [g.announced.date.slice(0, 4)] : ["undated"],
      },
    };
  });

  const byType = types.map((t) => [t, programmes.filter((g) => g.programmeType === t).length] as const).sort((a, b) => b[1] - a[1]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <PageHeader
        kicker="Context"
        title="Agreements & programmes"
        description={`${programmes.length} cooperation agreements, MoUs, studies, customer and fleet agreements, selections and national programmes. Each states what it does and does not establish.`}
        updated={DATASET_LAST_UPDATED}
      />
      <ul className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {byType.slice(0, 10).map(([t, n]) => (
          <li key={t} className="card p-4">
            <span className="block h-1 w-8 rounded-full" style={{ backgroundColor: PROGRAMME_TYPE_COLOR[t] ?? "var(--brand-teal)" }} aria-hidden />
            <p className="mt-2 text-2xl font-semibold tabular-nums">{n}</p>
            <p className="text-xs text-muted">{programmeTypeLabel(t)}</p>
          </li>
        ))}
      </ul>
      <FilterableList
        items={items}
        noun="agreements"
        placeholder="Search agreements, organizations, designs…"
        facets={[
          { id: "type", label: "Type", options: Object.fromEntries(types.map((t) => [t, { label: programmeTypeLabel(t), color: PROGRAMME_TYPE_COLOR[t] }])) },
          { id: "country", label: "Country", options: countryOpts, top: 10 },
          { id: "status", label: "Status", options: Object.fromEntries([...new Set(programmes.map((g) => g.status))].map((s) => [s, { label: statusLabel(s) }])) },
          { id: "year", label: "Year", top: 10 },
        ]}
      />
    </div>
  );
}
