export const dynamic = "force-static";

import type { Feature, FeatureCollection, Geometry, Position } from "geojson";
import { COUNTRIES } from "@/lib/geo";

/**
 * Rings that cross the antimeridian (Russia, Fiji…) jump from +180 to -180,
 * which web-mercator renderers draw as streaks across the map. Unwrap each
 * ring so longitudes stay continuous (e.g. 179 → 181 instead of 179 → -179).
 */
function unwrapRing(ring: Position[]): Position[] {
  let offset = 0;
  return ring.map(([lng, lat], i) => {
    if (i > 0) {
      const prev = ring[i - 1][0];
      if (lng - prev > 180) offset -= 360;
      else if (prev - lng > 180) offset += 360;
    }
    return [lng + offset, lat];
  });
}

function unwrap(g: Geometry): Geometry {
  if (g.type === "Polygon") return { ...g, coordinates: g.coordinates.map(unwrapRing) };
  if (g.type === "MultiPolygon") return { ...g, coordinates: g.coordinates.map((p) => p.map(unwrapRing)) };
  return g;
}

/**
 * Self-hosted 1:110m country boundaries (Natural Earth via world-atlas) for the
 * MapLibre basemap — prerendered at build, no third-party tile service or API key.
 */
export async function GET() {
  const fc: FeatureCollection = {
    type: "FeatureCollection",
    features: COUNTRIES.features
      .filter((f) => f.properties?.name !== "Antarctica")
      .map((f): Feature => ({ type: "Feature", properties: { name: f.properties?.name }, geometry: unwrap(f.geometry) })),
  };
  return new Response(JSON.stringify(fc), {
    headers: {
      "Content-Type": "application/geo+json; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
