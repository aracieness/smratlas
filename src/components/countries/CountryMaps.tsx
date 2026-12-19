import { geoCentroid, geoMercator, geoPath } from "d3-geo";
import { STAGES } from "@/data";
import { atlasName, COUNTRIES, countryFeature, worldPaths, worldProjection } from "@/lib/geo";
import type { Project } from "@/types/smr";

/**
 * World choropleth: countries shaded by number of tracked projects (teal ramp),
 * each linking to its country page. Server-rendered static SVG.
 */
export function CountryChoropleth({ summaries }: { summaries: { name: string; slug: string; count: number }[] }) {
  const W = 960;
  const H = 470;
  const projection = worldProjection(W, H);
  const path = geoPath(projection);
  const { graticule } = worldPaths(projection);
  const max = Math.max(1, ...summaries.map((s) => s.count));
  const byAtlas = new Map(summaries.map((s) => [atlasName(s.name), s]));

  return (
    <figure className="card overflow-hidden">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label="Countries shaded by number of tracked SMR projects">
        <path d={graticule} fill="none" stroke="var(--border)" strokeWidth={0.5} opacity={0.6} />
        {COUNTRIES.features
          .filter((f) => f.properties?.name !== "Antarctica")
          .map((f, i) => {
            const s = byAtlas.get(f.properties?.name);
            const d = path(f) ?? "";
            if (!s)
              return <path key={i} d={d} fill="var(--surface-2)" stroke="var(--border)" strokeWidth={0.4} />;
            const pct = 22 + Math.round((s.count / max) * 58);
            return (
              <a key={i} href={`/countries/${s.slug}`} className="group">
                <title>{`${s.name}: ${s.count} project${s.count === 1 ? "" : "s"}`}</title>
                <path
                  d={d}
                  fill={`color-mix(in srgb, var(--brand-teal) ${pct}%, var(--surface))`}
                  stroke="var(--surface)"
                  strokeWidth={0.8}
                  className="transition-[fill] group-hover:fill-[var(--brand-blue)]"
                />
              </a>
            );
          })}
      </svg>
      <figcaption className="flex items-center gap-3 border-t border-border px-5 py-3 text-xs text-muted">
        Projects per country
        <span className="h-2 w-32 rounded-full bg-[linear-gradient(90deg,color-mix(in_srgb,var(--brand-teal)_22%,var(--surface)),var(--brand-teal))]" aria-hidden />
        <span className="tabular-nums">1 – {max}</span>
      </figcaption>
    </figure>
  );
}

/** Country outline fitted to the frame, with stage-colored project markers. */
export function CountryMap({ name, projects }: { name: string; projects: Project[] }) {
  const W = 520;
  const H = 360;
  const feature = countryFeature(name);
  if (!feature) return null;
  const [cx] = geoCentroid(feature);
  // Rotate to the country's centroid so countries spanning the antimeridian (Russia) fit correctly.
  const projection = geoMercator().rotate([-cx, 0]).fitExtent(
    [
      [20, 20],
      [W - 20, H - 20],
    ],
    feature,
  );
  const path = geoPath(projection);
  const neighbours = path({ type: "FeatureCollection", features: COUNTRIES.features.filter((f) => f !== feature) }) ?? "";

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`Map of ${name} with SMR project locations`}>
      <rect width={W} height={H} fill="color-mix(in srgb, var(--brand-blue) 7%, var(--background))" />
      <path d={neighbours} fill="var(--surface-2)" stroke="var(--border)" strokeWidth={0.5} />
      <path d={path(feature) ?? ""} fill="color-mix(in srgb, var(--brand-teal) 16%, var(--surface))" stroke="color-mix(in srgb, var(--brand-teal) 55%, var(--border))" strokeWidth={1} />
      {projects.flatMap((p) => (p.location ? [{ ...p, location: p.location }] : [])).map((p) => {
        const [x, y] = projection([p.location.lng, p.location.lat]) ?? [0, 0];
        const color = STAGES[p.stage].color;
        return (
          <a key={p.slug} href={`/projects/${p.slug}`}>
            <title>{`${p.shortName} — ${STAGES[p.stage].label}`}</title>
            <circle cx={x} cy={y} r={14} fill={color} opacity={0.18} />
            <circle cx={x} cy={y} r={7} fill={color} stroke="var(--surface)" strokeWidth={2} />
          </a>
        );
      })}
    </svg>
  );
}
