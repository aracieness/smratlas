import type { Metadata } from "next";
import { DATASET_LAST_UPDATED } from "@/data";
import { getCountryByCode, getDesign, getProject, getRegulatoryActions } from "@/lib/data";
import { actionTypeLabel, formatDated, permissionStageLabel, REG_STATUS, regStatus } from "@/lib/labels";
import { PageHeader } from "@/components/ui/PageHeader";
import { FilterableList, type ListItem } from "@/components/ui/FilterableList";

export const metadata: Metadata = {
  title: "SMR Licensing Tracker — Design Reviews, Permits and Licences",
  description:
    "Every recorded SMR regulatory action: vendor design reviews, generic design assessments, design certifications, site and construction permits and operating licences, with status, dates, dockets and sources.",
  alternates: { canonical: "/licensing" },
};

export default function LicensingPage() {
  const actions = getRegulatoryActions();
  const countryOpts: Record<string, { label: string }> = {};
  const items: ListItem[] = actions.map((r) => {
    countryOpts[r.countryCode] = { label: getCountryByCode(r.countryCode)?.name ?? r.countryCode };
    const st = regStatus(r.status);
    const project = r.projectSlug ? getProject(r.projectSlug) : undefined;
    const design = r.designSlug ? getDesign(r.designSlug) : undefined;
    const dates = [r.submitted && `Submitted ${formatDated(r.submitted)}`, r.decision && `Decision ${formatDated(r.decision)}`].filter(Boolean).join(" · ");
    return {
      id: r.slug,
      href: project ? `/projects/${project.slug}` : design ? `/designs/${design.slug}` : undefined,
      title: r.name,
      kicker: `${r.regulator} · ${actionTypeLabel(r.actionType)}`,
      badge: { label: st.label, color: st.color },
      meta: [dates, project ? `Project: ${project.name}` : design ? `Design: ${design.name}` : "", r.docket?.length ? `Docket ${r.docket.join(", ")}` : ""].filter(Boolean).join(" · "),
      summary: r.summary,
      sort: r.decision?.date ?? r.submitted?.date,
      color: st.color,
      facets: {
        status: [r.status],
        country: [r.countryCode],
        regulator: [r.regulator],
        stage: [r.permissionStage],
        type: [r.actionType],
      },
    };
  });
  const statuses = [...new Set(actions.map((r) => r.status))].sort((a, b) => Object.keys(REG_STATUS).indexOf(a) - Object.keys(REG_STATUS).indexOf(b));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <PageHeader
        kicker="Policy & regulation"
        title="Licensing & permissions"
        description={`${actions.length} regulatory actions across ${new Set(actions.map((r) => r.regulator)).size} regulators — what was applied for, what was decided, and what each decision does not cover.`}
        updated={DATASET_LAST_UPDATED}
      />
      <ul className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {statuses.map((s) => (
          <li key={s} className="card p-4">
            <span className="block h-1 w-8 rounded-full" style={{ backgroundColor: regStatus(s).color }} aria-hidden />
            <p className="mt-2 text-2xl font-semibold tabular-nums">{actions.filter((r) => r.status === s).length}</p>
            <p className="text-xs text-muted">{regStatus(s).label}</p>
          </li>
        ))}
      </ul>
      <FilterableList
        items={items}
        noun="actions"
        placeholder="Search permits, regulators, dockets, projects…"
        facets={[
          { id: "status", label: "Status", options: Object.fromEntries(statuses.map((s) => [s, { label: regStatus(s).label, color: regStatus(s).color }])) },
          { id: "stage", label: "Permission", options: Object.fromEntries([...new Set(actions.map((r) => r.permissionStage))].map((s) => [s, { label: permissionStageLabel(s) }])) },
          { id: "country", label: "Country", options: countryOpts },
          { id: "regulator", label: "Regulator", top: 8 },
          { id: "type", label: "Action type", options: Object.fromEntries([...new Set(actions.map((r) => r.actionType))].map((s) => [s, { label: actionTypeLabel(s) }])), top: 8 },
        ]}
      />
    </div>
  );
}
