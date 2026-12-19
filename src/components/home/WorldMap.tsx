import { STAGES } from "@/data";
import { getCountryByCode, getDesign, getProjects } from "@/lib/data";
import { worldPaths, worldProjection } from "@/lib/geo";
import { MapMarkers, type MarkerDatum } from "./MapMarkers";

const W = 960;
const H = 470;

/**
 * Server component: projects the 1:110m land mask at render time, so the
 * client receives a static SVG path (no geo libraries in the browser bundle).
 */
export function WorldMap() {
  const projection = worldProjection(W, H);
  const { land, graticule } = worldPaths(projection);

  const markers: MarkerDatum[] = getProjects()
    .flatMap((p) => (p.location ? [{ ...p, location: p.location }] : []))
    .map((p) => {
      const [x, y] = projection([p.location.lng, p.location.lat]) ?? [0, 0];
      return {
        slug: p.slug,
        name: p.shortName,
        x,
        y,
        color: STAGES[p.stage].color,
        stage: STAGES[p.stage].label,
        mwe: p.capacityMWe,
        design: (p.designSlug && getDesign(p.designSlug)?.name) || "Design not recorded",
        country: getCountryByCode(p.countryCode)?.name ?? p.countryCode,
        r: 4.5 + Math.sqrt(p.capacityMWe ?? 0) / 7,
      };
    })
    // Larger plants first so small markers stay clickable on top.
    .sort((a, b) => b.r - a.r);

  // Nudge co-located markers apart (e.g. two Oak Ridge projects).
  for (let i = 0; i < markers.length; i++)
    for (let j = 0; j < i; j++) {
      if (Math.hypot(markers[i].x - markers[j].x, markers[i].y - markers[j].y) < 9) {
        markers[i].x += 10;
        markers[i].y -= 6;
      }
    }

  return (
    <div className="relative bg-[radial-gradient(ellipse_at_50%_40%,color-mix(in_srgb,var(--brand-blue)_9%,transparent),transparent_70%)]">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-labelledby="world-map-title">
        <title id="world-map-title">World map of tracked SMR projects, colored by stage</title>
        <path d={graticule} fill="none" stroke="var(--border)" strokeWidth={0.5} opacity={0.7} />
        <path
          d={land}
          fill="color-mix(in srgb, var(--brand-blue) 9%, var(--surface-2))"
          stroke="color-mix(in srgb, var(--brand-blue) 22%, var(--border))"
          strokeWidth={0.6}
        />
        <MapMarkers markers={markers} width={W} height={H} />
      </svg>
    </div>
  );
}
