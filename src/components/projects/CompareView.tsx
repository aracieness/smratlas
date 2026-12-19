"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, X } from "lucide-react";
import { BASIS_LABEL, COOLANT_LABEL, downloadCsv, formatDate, rowsToCsv, scopeLabel, type ProjectRow } from "@/lib/rows-core";
import { StageBadge } from "@/components/ui/StageBadge";

const MAX = 4;

type Metric = { label: string; get: (r: ProjectRow) => number | null; unit: string };
const BAR_METRICS: Metric[] = [
  { label: "Recorded capacity", get: (r) => r.capacityMWe, unit: "MWe" },
  { label: "Design output per module", get: (r) => r.moduleMWe, unit: "MWe" },
  { label: "Thermal output per module", get: (r) => r.moduleMWt, unit: "MWt" },
  { label: "Units", get: (r) => r.units, unit: "" },
];

const TEXT_ROWS: [string, (r: ProjectRow) => React.ReactNode][] = [
  ["Stage", (r) => <StageBadge stage={r.stage} />],
  ["Country", (r) => [r.countryName, r.region].filter(Boolean).join(" · ")],
  ["Capacity basis", (r) => (r.capacityMWe != null ? [BASIS_LABEL[r.capacityBasis], scopeLabel(r)].filter(Boolean).join(", ") : "—")],
  ["Site", (r) => r.site],
  ["Design", (r) => (r.designSlug ? <Link href={`/designs/${r.designSlug}`} className="link font-medium">{r.designName}</Link> : r.designName)],
  ["Reactor type", (r) => r.familyLabel],
  ["Coolant", (r) => COOLANT_LABEL[r.coolant] ?? r.coolant],
  ["Fuel", (r) => r.fuel || "Not recorded"],
  ["Neutron spectrum", (r) => r.spectrum],
  ["Construction start", (r) => formatDate(r.constructionStart)],
  ["Commercial operation", (r) => formatDate(r.commercialOperation)],
  ["Owner / utility", (r) => r.owners.join(", ") || "—"],
  ["Vendor", (r) => r.vendors.join(", ") || "—"],
  ["Applications", (r) => r.applications.join(", ") || "—"],
  ["Confidence", (r) => r.confidence ?? "—"],
  ["Last verified", (r) => r.lastVerified],
];

export function CompareView({ rows }: { rows: ProjectRow[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const ids = (params.get("ids") ?? "").split(",").filter(Boolean).slice(0, MAX);
  const selected = ids.map((id) => rows.find((r) => r.slug === id)).filter((r): r is ProjectRow => Boolean(r));
  const setIds = (next: string[]) => router.replace(`/projects/compare${next.length ? `?ids=${next.join(",")}` : ""}`, { scroll: false });
  const available = rows.filter((r) => !ids.includes(r.slug));

  if (selected.length === 0)
    return (
      <div className="card p-10 text-center">
        <p className="font-medium">No projects selected.</p>
        <p className="mt-1 text-sm text-muted">Tick up to four projects in the database, or add one below.</p>
        <AddSelect rows={available} onAdd={(s) => setIds([s])} />
      </div>
    );

  const cols = `14rem repeat(${selected.length}, minmax(12rem, 1fr))${selected.length < MAX ? " 11rem" : ""}`;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button type="button" className="btn btn-secondary" onClick={() => downloadCsv(rowsToCsv(selected), "smr-atlas-comparison.csv")}>
          Export comparison CSV
        </button>
      </div>
      <div className="card overflow-x-auto">
        <div className="grid min-w-max text-sm" style={{ gridTemplateColumns: cols }} role="table" aria-label="Project comparison">
          {/* Header row */}
          <div className="sticky left-0 z-10 border-b border-border bg-surface-2 p-4" role="columnheader" />
          {selected.map((r) => (
            <div key={r.slug} className="relative border-b border-l border-border p-4" role="columnheader">
              <span className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: r.stageColor }} aria-hidden />
              <button
                type="button"
                onClick={() => setIds(ids.filter((x) => x !== r.slug))}
                className="absolute top-3 right-3 rounded p-1 text-muted hover:bg-surface-2 hover:text-foreground"
                aria-label={`Remove ${r.name}`}
              >
                <X className="size-4" />
              </button>
              <Link href={`/projects/${r.slug}`} className="block pr-6 font-semibold hover:text-link">{r.name}</Link>
              <p className="mt-0.5 text-xs text-muted">{r.designName}</p>
            </div>
          ))}
          {selected.length < MAX && (
            <div className="flex items-center border-b border-l border-border p-4">
              <AddSelect rows={available} onAdd={(s) => setIds([...ids, s])} compact />
            </div>
          )}

          {/* Bar metrics */}
          {BAR_METRICS.map((m) => {
            const max = Math.max(...selected.map((r) => m.get(r) ?? 0), 1);
            return (
              <Row key={m.label} label={m.label} extra={selected.length < MAX}>
                {selected.map((r) => {
                  const v = m.get(r);
                  return (
                    <div key={r.slug} className="border-l border-border p-4" role="cell">
                      <div className="font-semibold tabular-nums">
                        {v != null ? v.toLocaleString("en-US") : <span className="font-normal text-muted">Not recorded</span>} {v != null && <span className="text-xs font-normal text-muted">{m.unit}</span>}
                        {v === max && selected.length > 1 && <span className="ml-1.5 rounded bg-surface-2 px-1 text-[10px] font-medium text-muted">MAX</span>}
                      </div>
                      <div className="mt-2 h-1.5 rounded-full bg-surface-2">
                        <div className="h-full rounded-full" style={{ width: `${((v ?? 0) / max) * 100}%`, backgroundColor: r.stageColor }} />
                      </div>
                    </div>
                  );
                })}
              </Row>
            );
          })}

          {/* Text rows */}
          {TEXT_ROWS.map(([label, get]) => (
            <Row key={label} label={label} extra={selected.length < MAX}>
              {selected.map((r) => (
                <div key={r.slug} className="border-l border-border p-4" role="cell">{get(r)}</div>
              ))}
            </Row>
          ))}
        </div>
      </div>
    </div>
  );
}

function Row({ label, children, extra }: { label: string; children: React.ReactNode; extra: boolean }) {
  return (
    <div className="contents [&>*]:border-t [&>*]:border-border" role="row">
      <div className="sticky left-0 z-10 bg-surface-2 p-4 text-xs font-medium text-muted" role="rowheader">{label}</div>
      {children}
      {extra && <div className="border-l border-border" />}
    </div>
  );
}

function AddSelect({ rows, onAdd, compact = false }: { rows: ProjectRow[]; onAdd: (slug: string) => void; compact?: boolean }) {
  return (
    <label className={`relative inline-flex items-center gap-2 ${compact ? "" : "mt-4"}`}>
      <Plus className="pointer-events-none absolute left-2.5 size-4 text-muted" aria-hidden />
      <span className="sr-only">Add project to comparison</span>
      <select
        value=""
        onChange={(e) => e.target.value && onAdd(e.target.value)}
        className="w-full rounded-lg border border-dashed border-border bg-surface py-2 pr-3 pl-8 text-sm text-muted hover:border-brand-teal focus:border-ring focus:outline-none"
      >
        <option value="">Add project…</option>
        {rows.map((r) => (
          <option key={r.slug} value={r.slug}>{r.name}</option>
        ))}
      </select>
    </label>
  );
}
