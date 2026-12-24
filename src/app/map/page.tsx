import type { Metadata } from "next";
import { Suspense } from "react";
import { getFacets, getProjectRows } from "@/lib/rows";
import { MapExplorer } from "@/components/map/MapExplorer";

export const metadata: Metadata = {
  title: "SMR Map: Small Modular Reactors Worldwide",
  description:
    "Explore every small modular reactor project on an interactive world map. Filter by stage, country, reactor type, coolant and developer.",
  alternates: { canonical: "/map" },
};

export default function MapPage() {
  const rows = getProjectRows();
  const facets = getFacets(rows);
  return (
    <>
      <h1 className="sr-only">Interactive global SMR map</h1>
      <Suspense fallback={<div className="h-[calc(100dvh-7.1rem)] animate-pulse bg-surface-2 xl:h-[calc(100dvh-4rem)]" />}>
        <MapExplorer rows={rows} facets={facets} />
      </Suspense>
      {/* Crawlable list for no-JS / search engines */}
      <noscript>
        <ul>
          {rows.map((r) => (
            <li key={r.slug}>
              <a href={`/projects/${r.slug}`}>{r.name}</a> — {r.stageLabel}, {r.countryName}
            </li>
          ))}
        </ul>
      </noscript>
    </>
  );
}
