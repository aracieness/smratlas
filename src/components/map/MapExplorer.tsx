"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import * as maplibregl from "maplibre-gl";
import type { GeoJSONSource, Map as MLMap, MapLayerMouseEvent } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { ArrowRight, List, Search, SlidersHorizontal, X } from "lucide-react";
import {
  activeFilterCount,
  applyFilters,
  COOLANT_LABEL,
  EMPTY_FILTERS,
  filtersFromParams,
  filtersToQuery,
  formatDate,
  type FilterKey,
  type ProjectFilters,
  type ProjectRow,
} from "@/lib/rows-core";
import type { Facets } from "@/lib/rows";
import { FilterPanel } from "@/components/projects/FilterPanel";
import { StageBadge } from "@/components/ui/StageBadge";

/** world-atlas uses some long-form names; map our country names to them for highlighting. */
const ATLAS_NAME: Record<string, string> = { "United States": "United States of America" };

const cssVar = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

function themeColors() {
  return {
    ocean: mix(cssVar("--brand-blue"), cssVar("--background"), 11),
    land: cssVar("--surface"),
    landActive: mix(cssVar("--brand-teal"), cssVar("--surface"), 18),
    border: mix(cssVar("--brand-blue"), cssVar("--border"), 25),
    halo: cssVar("--surface"),
  };
}

/** Parse #rgb / #rrggbb / rgb() (the CSS minifier may shorten hex values). */
function parseColor(c: string): number[] {
  if (c.startsWith("rgb")) return (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
  const h = c.replace("#", "");
  const full = h.length === 3 ? [...h].map((ch) => ch + ch).join("") : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
}

/** Mix two colors (pct of a into b) → rgb() string MapLibre can parse. */
function mix(a: string, b: string, pct: number) {
  const p = parseColor;
  const [x, y] = [p(a), p(b)];
  const t = pct / 100;
  return `rgb(${x.map((v, i) => Math.round(v * t + y[i] * (1 - t))).join(",")})`;
}

type MappedRow = ProjectRow & { lat: number; lng: number };
/** Rows with a disclosed site; undisclosed sites are listed but not pinned. */
const mapped = (rows: ProjectRow[]) => rows.filter((r): r is MappedRow => r.lat != null && r.lng != null);

function toGeoJSON(rows: ProjectRow[]): GeoJSON.FeatureCollection<GeoJSON.Point> {
  return {
    type: "FeatureCollection",
    features: mapped(rows).map((r) => ({
      type: "Feature",
      id: r.slug,
      geometry: { type: "Point", coordinates: [r.lng, r.lat] },
      properties: { slug: r.slug, color: r.stageColor, mwe: r.capacityMWe ?? 0, name: r.shortName },
    })),
  };
}

/** The map popup takes an HTML string, so every record value must be escaped. */
const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function MapExplorer({ rows, facets }: { rows: ProjectRow[]; facets: Facets }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [filters, setFilters] = useState<ProjectFilters>(() => filtersFromParams(params));
  const [selected, setSelected] = useState<string | null>(params.get("focus"));
  const [panel, setPanel] = useState<"filters" | "list" | null>(() =>
    // Client-only component. On small screens the panel covers the map, so start with it closed.
    typeof window !== "undefined" && window.innerWidth < 1024 ? null : "filters",
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const [ready, setReady] = useState(false);

  const filtered = useMemo(() => applyFilters(rows, filters), [rows, filters]);
  const active = activeFilterCount(filters);
  const selectedRow = rows.find((r) => r.slug === selected) ?? null;
  const stageCounts = useMemo(() => {
    const base = applyFilters(rows, { ...filters, stage: [] });
    return base.reduce<Record<string, number>>((m, r) => ((m[r.kpiGroup] = (m[r.kpiGroup] ?? 0) + 1), m), {});
  }, [rows, filters]);

  const update = (next: ProjectFilters) => {
    setFilters(next);
    router.replace(`${pathname}${filtersToQuery(next)}`, { scroll: false });
  };
  const toggle = (key: FilterKey, id: string) =>
    update({ ...filters, [key]: filters[key].includes(id) ? filters[key].filter((x) => x !== id) : [...filters[key], id] });

  // Latest filtered rows for map event handlers that are registered once.
  const rowsRef = useRef(filtered);
  useEffect(() => {
    rowsRef.current = filtered;
  }, [filtered]);

  /* ---------- init map once ---------- */
  useEffect(() => {
    if (!containerRef.current) return;
    maplibregl.setWorkerUrl("/vendor/maplibre-gl-worker.mjs");
    const c = themeColors();
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {
          countries: { type: "geojson", data: `${window.location.origin}/data/countries.geojson` },
          projects: { type: "geojson", data: toGeoJSON([]), promoteId: "slug" },
        },
        layers: [
          { id: "ocean", type: "background", paint: { "background-color": c.ocean } },
          { id: "land", type: "fill", source: "countries", paint: { "fill-color": c.land } },
          { id: "land-active", type: "fill", source: "countries", filter: ["in", ["get", "name"], ["literal", []]], paint: { "fill-color": c.landActive } },
          { id: "borders", type: "line", source: "countries", paint: { "line-color": c.border, "line-width": 0.6 } },
          {
            id: "project-halo",
            type: "circle",
            source: "projects",
            paint: {
              "circle-color": ["get", "color"],
              "circle-opacity": ["case", ["boolean", ["feature-state", "hover"], false], 0.32, 0.16],
              "circle-radius": ["interpolate", ["linear"], ["zoom"], 1, ["+", 10, ["/", ["sqrt", ["get", "mwe"]], 3]], 6, ["+", 20, ["/", ["sqrt", ["get", "mwe"]], 1.6]]],
            },
          },
          {
            id: "project",
            type: "circle",
            source: "projects",
            paint: {
              "circle-color": ["get", "color"],
              "circle-stroke-color": c.halo,
              "circle-stroke-width": ["case", ["boolean", ["feature-state", "selected"], false], 3.5, 2],
              "circle-radius": ["interpolate", ["linear"], ["zoom"], 1, ["+", 5, ["/", ["sqrt", ["get", "mwe"]], 7]], 6, ["+", 9, ["/", ["sqrt", ["get", "mwe"]], 3.5]]],
            },
          },
        ],
      },
      center: [10, 30],
      zoom: 1.3,
      minZoom: 1,
      maxZoom: 6.5,
      attributionControl: { compact: true, customAttribution: "Boundaries: Natural Earth" },
      renderWorldCopies: false,
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
    map.addControl(new maplibregl.FullscreenControl(), "bottom-right");

    const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 14, className: "smr-popup" });
    let hovered: string | null = null;

    map.on("mousemove", "project", (e: MapLayerMouseEvent) => {
      const f = e.features?.[0];
      if (!f) return;
      map.getCanvas().style.cursor = "pointer";
      const slug = String(f.properties.slug);
      if (hovered && hovered !== slug) map.setFeatureState({ source: "projects", id: hovered }, { hover: false });
      hovered = slug;
      map.setFeatureState({ source: "projects", id: slug }, { hover: true });
      const r = mapped(rowsRef.current).find((x) => x.slug === slug);
      if (!r) return;
      popup
        .setLngLat([r.lng, r.lat])
        .setHTML(
          `<div class="text-[11px] font-medium" style="color:var(--muted)"><span style="display:inline-block;width:8px;height:8px;border-radius:9999px;background:${esc(r.stageColor)};margin-right:6px"></span>${esc(r.stageLabel)} · ${esc(r.countryName)}</div>` +
            `<div style="font-weight:600;font-size:13px;margin-top:2px">${esc(r.name)}</div>` +
            `<div style="font-size:11px;color:var(--muted);margin-top:3px">${esc(r.designName)} · <b style="color:var(--foreground)">${r.capacityMWe != null ? `${r.capacityMWe.toLocaleString("en-US")} MWe` : "Capacity not recorded"}</b></div>`,
        )
        .addTo(map);
    });
    map.on("mouseleave", "project", () => {
      map.getCanvas().style.cursor = "";
      if (hovered) map.setFeatureState({ source: "projects", id: hovered }, { hover: false });
      hovered = null;
      popup.remove();
    });
    map.on("click", "project", (e: MapLayerMouseEvent) => {
      const slug = e.features?.[0]?.properties.slug;
      if (slug) setSelected(String(slug));
    });

    map.on("load", () => setReady(true));
    mapRef.current = map;

    // Re-theme when the user toggles light/dark.
    const obs = new MutationObserver(() => {
      const t = themeColors();
      map.setPaintProperty("ocean", "background-color", t.ocean);
      map.setPaintProperty("land", "fill-color", t.land);
      map.setPaintProperty("land-active", "fill-color", t.landActive);
      map.setPaintProperty("borders", "line-color", t.border);
      map.setPaintProperty("project", "circle-stroke-color", t.halo);
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      obs.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  /* ---------- sync data + highlighted countries ---------- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    (map.getSource("projects") as GeoJSONSource).setData(toGeoJSON(filtered));
    const names = [...new Set(filtered.map((r) => ATLAS_NAME[r.countryName] ?? r.countryName))];
    map.setFilter("land-active", ["in", ["get", "name"], ["literal", names]]);
  }, [filtered, ready]);

  /* ---------- selection: feature state + fly ---------- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    for (const r of rows) map.setFeatureState({ source: "projects", id: r.slug }, { selected: r.slug === selected });
    if (selectedRow && selectedRow.lat != null && selectedRow.lng != null) map.flyTo({ center: [selectedRow.lng, selectedRow.lat], zoom: Math.max(map.getZoom(), 3.4), speed: 1.4, essential: true });
  }, [selected, selectedRow, rows, ready]);

  const fitAll = (duration = 900) => {
    const map = mapRef.current;
    const pts = mapped(filtered);
    if (!map || !pts.length) return;
    const b = new maplibregl.LngLatBounds();
    pts.forEach((r) => b.extend([r.lng, r.lat]));
    // On desktop the panel is docked beside the map; on mobile it overlays, so leave room for it.
    const overlay = panel && window.innerWidth < 1024;
    map.fitBounds(b, {
      padding: { top: 90, bottom: 60, left: overlay ? 40 : 50, right: 60 },
      maxZoom: 5,
      duration,
    });
  };

  // Initial view: frame all visible projects (unless a project is focused via ?focus=).
  const didFit = useRef(false);
  useEffect(() => {
    if (!ready || didFit.current || selected) return;
    didFit.current = true;
    fitAll(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once when the map is ready
  }, [ready]);

  // Docked panel width on desktop; the map area starts after it.
  const dock = panel ? "lg:left-[22rem]" : "";

  return (
    <div className="relative h-[calc(100dvh-7.1rem)] min-h-[520px] overflow-hidden xl:h-[calc(100dvh-4rem)]">
      {/* MapLibre forces position:relative on its container, so position a wrapper instead. */}
      <div className={`absolute inset-0 transition-[left] duration-300 ${dock}`}>
        <div ref={containerRef} className="h-full w-full" aria-label="Interactive SMR map" role="region" />
      </div>

      {/* Top bar */}
      <div className={`pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-wrap items-start gap-2 p-3 sm:p-4 ${dock}`}>
        <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-border bg-surface/95 p-1 shadow-card backdrop-blur">
          <button type="button" onClick={() => setPanel(panel === "filters" ? null : "filters")} aria-pressed={panel === "filters"} className={`btn py-2 ${panel === "filters" ? "btn-primary" : ""}`}>
            <SlidersHorizontal className="size-4" aria-hidden /> Filters{active ? ` (${active})` : ""}
          </button>
          <button type="button" onClick={() => setPanel(panel === "list" ? null : "list")} aria-pressed={panel === "list"} className={`btn py-2 ${panel === "list" ? "btn-primary" : ""}`}>
            <List className="size-4" aria-hidden /> List
          </button>
        </div>
        <label className="pointer-events-auto relative min-w-52 flex-1 sm:max-w-sm">
          <span className="sr-only">Search projects on map</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            type="search"
            value={filters.q}
            onChange={(e) => update({ ...filters, q: e.target.value })}
            placeholder="Search projects…"
            className="w-full rounded-xl border border-border bg-surface/95 py-2.5 pr-3 pl-9 text-sm shadow-card backdrop-blur placeholder:text-muted focus:border-ring focus:outline-none"
          />
        </label>
        <div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-border bg-surface/95 px-3 py-2 text-sm shadow-card backdrop-blur">
          <span className="font-semibold tabular-nums">{filtered.length}</span>
          <span className="text-muted">projects</span>
          <span className="text-border">|</span>
          <button type="button" onClick={() => fitAll()} className="link text-sm font-medium">Fit</button>
        </div>
      </div>

      {/* Left panel */}
      {panel && (
        <div className="absolute top-20 bottom-4 left-3 z-20 w-[min(21rem,calc(100%-1.5rem))] overflow-y-auto rounded-2xl border border-border bg-surface/97 p-5 shadow-card backdrop-blur sm:left-4 lg:top-0 lg:bottom-0 lg:left-0 lg:w-[22rem] lg:rounded-none lg:border-y-0 lg:border-l-0 lg:bg-surface lg:shadow-none">
          {panel === "filters" ? (
            <FilterPanel filters={filters} facets={facets} stageCounts={stageCounts} onToggle={toggle} onClear={() => update(EMPTY_FILTERS)} activeCount={active} />
          ) : (
            <>
              <h2 className="mb-3 text-sm font-semibold">
                {filtered.length} projects
                {filtered.length - mapped(filtered).length > 0 && (
                  <span className="ml-1 font-normal text-muted">({filtered.length - mapped(filtered).length} with undisclosed site, not pinned)</span>
                )}
              </h2>
              <ul className="-mx-2 space-y-0.5">
                {filtered.map((r) => (
                  <li key={r.slug}>
                    <button
                      type="button"
                      onClick={() => setSelected(r.slug)}
                      className={`flex w-full items-start gap-2.5 rounded-lg px-2 py-2 text-left hover:bg-surface-2 ${selected === r.slug ? "bg-surface-2" : ""}`}
                    >
                      <span className="mt-1.5 size-2.5 shrink-0 rounded-full" style={{ backgroundColor: r.stageColor }} aria-hidden />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{r.name}</span>
                        <span className="block truncate text-xs text-muted">{r.designName} · {r.countryName}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      {/* Selected project card */}
      {selectedRow && (
        <div className="absolute right-3 bottom-4 z-10 w-[min(22rem,calc(100%-1.5rem))] rounded-2xl border border-border bg-surface p-5 shadow-card sm:right-16">
          <span className="absolute inset-x-0 top-0 h-1 rounded-t-2xl" style={{ backgroundColor: selectedRow.stageColor }} aria-hidden />
          <button type="button" onClick={() => setSelected(null)} className="absolute top-3 right-3 rounded p-1 text-muted hover:bg-surface-2" aria-label="Close">
            <X className="size-4" />
          </button>
          <StageBadge stage={selectedRow.stage} />
          <h2 className="mt-2 pr-6 font-semibold">{selectedRow.name}</h2>
          <p className="text-xs text-muted">{[selectedRow.site, selectedRow.region, selectedRow.countryName].filter(Boolean).join(", ")}</p>
          <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-border pt-3 text-xs">
            <div><dt className="text-muted">Design</dt><dd className="font-medium">{selectedRow.designName}</dd></div>
            <div><dt className="text-muted">MWe</dt><dd className="font-medium tabular-nums">{selectedRow.capacityMWe != null ? selectedRow.capacityMWe.toLocaleString("en-US") : "Not recorded"}</dd></div>
            <div><dt className="text-muted">Operation</dt><dd className="font-medium">{formatDate(selectedRow.commercialOperation)}</dd></div>
            <div><dt className="text-muted">Type</dt><dd className="font-medium">{selectedRow.familyLabel}</dd></div>
            <div className="col-span-2"><dt className="text-muted">Coolant</dt><dd className="font-medium">{COOLANT_LABEL[selectedRow.coolant]}</dd></div>
          </dl>
          <Link href={`/projects/${selectedRow.slug}`} className="btn btn-primary mt-4 w-full justify-center">
            Project details <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      )}
    </div>
  );
}
