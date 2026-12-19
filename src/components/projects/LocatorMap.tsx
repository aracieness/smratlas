import { geoOrthographic, geoPath, geoGraticule10 } from "d3-geo";
import { LAND } from "@/lib/geo";

/** Small globe centred on the project — static SVG, server-rendered. */
export function LocatorMap({ lat, lng, color, label }: { lat: number; lng: number; color: string; label: string }) {
  const S = 240;
  const projection = geoOrthographic()
    .rotate([-lng, -lat * 0.7])
    .fitExtent(
      [
        [8, 8],
        [S - 8, S - 8],
      ],
      { type: "Sphere" },
    );
  const path = geoPath(projection);
  const [x, y] = projection([lng, lat]) ?? [S / 2, S / 2];

  return (
    <svg viewBox={`0 0 ${S} ${S}`} className="mx-auto block h-auto w-full max-w-60" role="img" aria-label={`Location: ${label}`}>
      <path d={path({ type: "Sphere" }) ?? ""} fill="color-mix(in srgb, var(--brand-blue) 6%, var(--surface))" stroke="var(--border)" />
      <path d={path(geoGraticule10()) ?? ""} fill="none" stroke="var(--border)" strokeWidth={0.5} />
      <path d={path(LAND) ?? ""} fill="color-mix(in srgb, var(--brand-blue) 14%, var(--surface-2))" stroke="color-mix(in srgb, var(--brand-blue) 28%, var(--border))" strokeWidth={0.5} />
      <circle cx={x} cy={y} r={9} fill={color} className="map-pulse" style={{ transformOrigin: `${x}px ${y}px` }} />
      <circle cx={x} cy={y} r={16} fill={color} opacity={0.15} />
      <circle cx={x} cy={y} r={7} fill={color} stroke="var(--surface)" strokeWidth={2.5} />
    </svg>
  );
}
