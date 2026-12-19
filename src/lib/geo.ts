import { geoGraticule10, geoNaturalEarth1, geoPath, type GeoProjection } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import type { FeatureCollection } from "geojson";
import land110m from "world-atlas/land-110m.json";
import countries110m from "world-atlas/countries-110m.json";

/** Server-only geo helpers: projected once at render/build time, shipped as static SVG paths. */
const landTopo = land110m as unknown as Topology<{ land: GeometryCollection }>;
export const LAND = feature(landTopo, landTopo.objects.land);

const countriesTopo = countries110m as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
export const COUNTRIES = feature(countriesTopo, countriesTopo.objects.countries) as FeatureCollection;

export function worldProjection(width: number, height: number): GeoProjection {
  // Extra bottom extent crops most of Antarctica.
  return geoNaturalEarth1().fitExtent(
    [
      [6, 6],
      [width - 6, height + height * 0.13],
    ],
    LAND,
  );
}

export function worldPaths(projection: GeoProjection) {
  const path = geoPath(projection);
  return { land: path(LAND) ?? "", graticule: path(geoGraticule10()) ?? "" };
}

/** world-atlas uses some long-form names; map our country names onto them. */
const ATLAS_NAMES: Record<string, string> = { "United States": "United States of America" };
export const atlasName = (name: string) => ATLAS_NAMES[name] ?? name;

export const countryFeature = (name: string) => COUNTRIES.features.find((f) => f.properties?.name === atlasName(name));
