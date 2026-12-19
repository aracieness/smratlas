"use client";

import { useMemo, useState } from "react";
import { Ruler } from "lucide-react";

export interface VesselDatum {
  slug: string;
  name: string;
  familyLabel: string;
  color: string;
  heightM: number;
  diameterM: number;
  netMWe: number | null;
  approximate: boolean;
}

type SortKey = "height" | "mwe" | "name";

/** Pixels per metre is constant across all vessels — everything is drawn to one scale. */
const PX_PER_M = 15;
const GROUND_Y = 470;
const TOP_PAD = 40;
const HUMAN_H = 1.8;

/**
 * Reactor vessel drawn as a cylinder with 2:1 ellipsoidal heads — the usual RPV
 * shape — so height and diameter both stay to scale.
 */
function Vessel({ x, d, h, color, active }: { x: number; d: number; h: number; color: string; active: boolean }) {
  const w = d * PX_PER_M;
  const H = h * PX_PER_M;
  const head = Math.min(w / 4, H / 4); // 2:1 ellipsoidal head depth = D/4
  const top = GROUND_Y - H;
  const body = `M${x},${top + head} A${w / 2},${head} 0 0 1 ${x + w},${top + head} L${x + w},${GROUND_Y - head} A${w / 2},${head} 0 0 1 ${x},${GROUND_Y - head} Z`;
  return (
    <g>
      <defs>
        <linearGradient id={`g-${x}`} x1="0" x2="1">
          <stop offset="0" stopColor={color} stopOpacity={active ? 0.5 : 0.3} />
          <stop offset="0.45" stopColor={color} stopOpacity={active ? 0.22 : 0.12} />
          <stop offset="1" stopColor={color} stopOpacity={active ? 0.55 : 0.32} />
        </linearGradient>
      </defs>
      <path d={body} fill={`url(#g-${x})`} stroke={color} strokeWidth={active ? 2.5 : 1.6} />
      {/* core region (schematic): lower ~40% of the vessel */}
      <rect x={x + w * 0.2} y={GROUND_Y - head - H * 0.42} width={w * 0.6} height={H * 0.32} rx={3} fill={color} opacity={active ? 0.55 : 0.35} />
    </g>
  );
}

function Human({ x }: { x: number }) {
  const s = PX_PER_M; // metres → px
  const top = GROUND_Y - HUMAN_H * s;
  return (
    <g fill="var(--muted)" aria-label="1.8 m person for scale">
      <circle cx={x} cy={top + 0.11 * s} r={0.11 * s} />
      <rect x={x - 0.2 * s} y={top + 0.25 * s} width={0.4 * s} height={0.75 * s} rx={0.1 * s} />
      <rect x={x - 0.17 * s} y={top + 0.98 * s} width={0.15 * s} height={0.82 * s} rx={0.06 * s} />
      <rect x={x + 0.02 * s} y={top + 0.98 * s} width={0.15 * s} height={0.82 * s} rx={0.06 * s} />
    </g>
  );
}

export function VesselsToScale({ vessels }: { vessels: VesselDatum[] }) {
  const [hidden, setHidden] = useState<string[]>([]);
  const [sort, setSort] = useState<SortKey>("height");
  const [hover, setHover] = useState<string | null>(null);

  const shown = useMemo(() => {
    const v = vessels.filter((x) => !hidden.includes(x.slug));
    return v.sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : sort === "mwe" ? (b.netMWe ?? 0) - (a.netMWe ?? 0) : b.heightM - a.heightM));
  }, [vessels, hidden, sort]);

  // Layout left → right with fixed gaps, human figure first.
  const GAP = 46;
  const { placed, end } = shown.reduce(
    (acc, v) => {
      const w = v.diameterM * PX_PER_M;
      const slotW = Math.max(w, 92);
      acc.placed.push({ ...v, x: acc.end + (slotW - w) / 2, cx: acc.end + slotW / 2 });
      return { placed: acc.placed, end: acc.end + slotW + GAP };
    },
    { placed: [] as (VesselDatum & { x: number; cx: number })[], end: 90 },
  );
  const width = Math.max(end + 10, 640);
  const maxH = Math.max(30, ...shown.map((v) => v.heightM));
  const svgTop = GROUND_Y - maxH * PX_PER_M - TOP_PAD;
  const viewH = GROUND_Y - svgTop + 70;

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 border-b border-border p-4">
        <Ruler className="size-4 text-brand-teal" aria-hidden />
        <span className="text-sm font-semibold">Reactor vessels to scale</span>
        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          {vessels.map((v) => {
            const on = !hidden.includes(v.slug);
            return (
              <button
                key={v.slug}
                type="button"
                aria-pressed={on}
                onClick={() => setHidden((h) => (on ? [...h, v.slug] : h.filter((s) => s !== v.slug)))}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${on ? "border-transparent bg-surface-2 text-foreground" : "border-border text-muted line-through opacity-70"}`}
              >
                <span className="size-2 rounded-full" style={{ backgroundColor: v.color }} aria-hidden />
                {v.name}
              </button>
            );
          })}
          <label className="ml-2 flex items-center gap-1.5 text-xs text-muted">
            Sort
            <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="rounded-md border border-border bg-surface px-2 py-1 text-xs text-foreground">
              <option value="height">Height</option>
              <option value="mwe">Output</option>
              <option value="name">Name</option>
            </select>
          </label>
        </div>
      </div>

      <div className="overflow-x-auto bg-[linear-gradient(180deg,color-mix(in_srgb,var(--brand-sky)_6%,transparent),transparent)]">
        <svg viewBox={`0 ${svgTop} ${width} ${viewH}`} width={width} height={viewH} className="block min-w-full" role="img" aria-label="Reactor pressure vessel heights and diameters drawn to a common scale next to a 1.8 metre person">
          {/* height grid every 5 m */}
          {Array.from({ length: Math.floor(maxH / 5) + 1 }, (_, i) => i * 5).map((m) => {
            const y = GROUND_Y - m * PX_PER_M;
            return (
              <g key={m}>
                <line x1={40} x2={width} y1={y} y2={y} stroke="var(--border)" strokeDasharray={m === 0 ? undefined : "3 5"} strokeWidth={m === 0 ? 1.5 : 1} />
                <text x={34} y={y + 4} textAnchor="end" fontSize={11} fill="var(--muted)" className="tabular-nums">{m} m</text>
              </g>
            );
          })}

          <Human x={62} />
          <text x={62} y={GROUND_Y + 18} textAnchor="middle" fontSize={10} fill="var(--muted)">1.8 m</text>

          {placed.map((v) => {
            const active = hover === v.slug;
            const top = GROUND_Y - v.heightM * PX_PER_M;
            return (
              <g key={v.slug} onMouseEnter={() => setHover(v.slug)} onMouseLeave={() => setHover(null)} className="cursor-default" opacity={hover && !active ? 0.45 : 1} style={{ transition: "opacity 150ms" }}>
                <Vessel x={v.x} d={v.diameterM} h={v.heightM} color={v.color} active={active} />
                {/* height dimension label above */}
                <text x={v.cx} y={top - 10} textAnchor="middle" fontSize={12} fontWeight={600} fill="var(--foreground)" className="tabular-nums">
                  {v.approximate ? "≈" : ""}{v.heightM} m
                </text>
                <a href={`/designs/${v.slug}`}><text x={v.cx} y={GROUND_Y + 20} textAnchor="middle" fontSize={12} fontWeight={600} fill="var(--link)" className="underline-offset-2 hover:underline">{v.name}</text></a>
                <text x={v.cx} y={GROUND_Y + 36} textAnchor="middle" fontSize={10.5} fill="var(--muted)">
                  {v.familyLabel} · ⌀{v.diameterM} m{v.netMWe != null ? ` · ${v.netMWe} MWe` : ""}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <p className="border-t border-border px-4 py-3 text-xs text-muted">
        Schematic reactor pressure/vessel envelopes drawn to a common scale from public approximations (≈). Not engineering data. Designs without reliable public vessel dimensions are omitted.
      </p>
    </div>
  );
}
