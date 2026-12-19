"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export interface MarkerDatum {
  slug: string;
  name: string;
  x: number;
  y: number;
  r: number;
  color: string;
  stage: string;
  mwe: number | null;
  design: string;
  country: string;
}

/** Interactive SVG markers with a pulse halo and a hover/focus tooltip card. */
export function MapMarkers({ markers, width, height }: { markers: MarkerDatum[]; width: number; height: number }) {
  const router = useRouter();
  const [hover, setHover] = useState<MarkerDatum | null>(null);

  const tipW = 210;
  const tipH = 86;
  const tipX = hover ? Math.min(Math.max(hover.x - tipW / 2, 6), width - tipW - 6) : 0;
  // Prefer above the marker; flip below only if there is room there.
  const above = hover ? hover.y - hover.r - tipH - 10 > 0 || hover.y + hover.r + tipH + 10 > height : true;
  const tipY = hover ? (above ? hover.y - hover.r - tipH - 10 : hover.y + hover.r + 10) : 0;

  return (
    <g>
      {markers.map((m) => (
        <g
          key={m.slug}
          role="link"
          tabIndex={0}
          aria-label={`${m.name}, ${m.country}: ${m.stage}${m.mwe != null ? `, ${m.mwe} MWe` : ""}`}
          className="cursor-pointer outline-none"
          onMouseEnter={() => setHover(m)}
          onMouseLeave={() => setHover(null)}
          onFocus={() => setHover(m)}
          onBlur={() => setHover(null)}
          onClick={() => router.push(`/projects/${m.slug}`)}
          onKeyDown={(e) => e.key === "Enter" && router.push(`/projects/${m.slug}`)}
        >
          <circle cx={m.x} cy={m.y} r={m.r} fill={m.color} className="map-pulse" style={{ transformOrigin: `${m.x}px ${m.y}px` }} />
          <circle cx={m.x} cy={m.y} r={m.r * 2} fill={m.color} opacity={0.12} />
          <circle
            cx={m.x}
            cy={m.y}
            r={hover?.slug === m.slug ? m.r + 2 : m.r}
            fill={m.color}
            stroke="var(--surface)"
            strokeWidth={2}
            style={{ transition: "r 150ms ease" }}
          />
        </g>
      ))}

      {hover && (
        <foreignObject x={tipX} y={tipY} width={tipW} height={tipH} pointerEvents="none">
          <div className="h-full rounded-lg border border-border bg-surface px-3 py-2 text-left shadow-card">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
              <span className="size-2 rounded-full" style={{ backgroundColor: hover.color }} />
              {hover.stage} · {hover.country}
            </div>
            <div className="mt-0.5 truncate text-[13px] font-semibold text-foreground">{hover.name}</div>
            <div className="mt-1 text-[11px] text-muted">
              {hover.design}{hover.mwe != null && <> · <span className="font-medium text-foreground tabular-nums">{hover.mwe.toLocaleString("en-US")}</span> MWe</>}
            </div>
          </div>
        </foreignObject>
      )}
    </g>
  );
}
