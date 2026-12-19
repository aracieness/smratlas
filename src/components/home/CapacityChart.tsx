import { KPI_GROUPS, STAGES } from "@/data";
import { getProjects, plantMWe } from "@/lib/data";

/** Horizontal bars: planned net capacity (MWe) per stage group. Server-rendered CSS bars. */
export function CapacityChart() {
  const totals = new Map<string, number>();
  for (const p of getProjects()) {
    const g = STAGES[p.stage].kpiGroup;
    totals.set(g, (totals.get(g) ?? 0) + (plantMWe(p) ?? 0));
  }
  const rows = KPI_GROUPS.map((g) => ({ ...g, mwe: totals.get(g.id) ?? 0 })).filter((r) => r.mwe > 0);
  const max = Math.max(...rows.map((r) => r.mwe));

  return (
    <figure className="card p-6">
      <figcaption className="mb-5 flex items-baseline justify-between">
        <span className="font-semibold">Capacity by stage</span>
        <span className="text-xs text-muted">Recorded plant MWe</span>
      </figcaption>
      <ul className="space-y-3.5">
        {rows.map((r) => (
          <li key={r.id} className="grid grid-cols-[8.5rem_1fr_4rem] items-center gap-3 text-sm">
            <span className="truncate text-muted">{r.label}</span>
            <span className="h-3 overflow-hidden rounded-full bg-surface-2">
              <span
                className="block h-full rounded-full"
                style={{
                  width: `${(r.mwe / max) * 100}%`,
                  background: `linear-gradient(90deg, color-mix(in srgb, ${r.color} 70%, transparent), ${r.color})`,
                }}
              />
            </span>
            <span className="text-right font-medium tabular-nums">{Math.round(r.mwe).toLocaleString("en-US")}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
