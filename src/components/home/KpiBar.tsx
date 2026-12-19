import Link from "next/link";
import { KPI_GROUPS } from "@/data";
import { getStats } from "@/lib/data";

export function KpiBar() {
  const { byKpiGroup, projects } = getStats();
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
      {KPI_GROUPS.map(({ id, label, color }) => {
        const count = byKpiGroup[id];
        const share = projects ? (count / projects) * 100 : 0;
        return (
          <li key={id}>
            <Link
              href={`/projects?stage=${id}`}
              className="group card relative block overflow-hidden p-4 transition-all hover:-translate-y-0.5 hover:border-[var(--kpi)]"
              style={{ "--kpi": color } as React.CSSProperties}
            >
              <span className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: color }} aria-hidden />
              <span className="flex items-center gap-2 text-xs font-medium text-muted">
                <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden />
                {label}
              </span>
              <span className="mt-2 block text-3xl font-semibold tabular-nums tracking-tight">{count}</span>
              <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
                <span className="block h-full rounded-full" style={{ width: `${share}%`, backgroundColor: color }} />
              </span>
              <span className="mt-1.5 block text-[11px] text-muted">{share.toFixed(0)}% of tracked projects</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
