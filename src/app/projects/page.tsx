import type { Metadata } from "next";
import { Suspense } from "react";
import { getFacets, getProjectRows } from "@/lib/rows";
import { EMPTY_FILTERS } from "@/lib/rows-core";
import { DATASET_LAST_UPDATED } from "@/data";
import { ProjectsExplorer, ProjectsExplorerFromUrl } from "@/components/projects/ProjectsExplorer";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "SMR Projects Database",
  description:
    "Filter every small modular reactor project worldwide by stage, country, reactor type, coolant and developer. Compare up to four projects side by side.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  const rows = getProjectRows();
  const facets = getFacets(rows);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader
        kicker="Database"
        title="SMR projects"
        description={`${rows.length} projects tracked worldwide. Filter by stage, country, reactor type or developer, and compare up to four side by side.`}
        updated={DATASET_LAST_UPDATED}
      />
      {/* Fallback = full, unfiltered list prerendered in HTML (crawlable); URL filters apply on hydration. */}
      <Suspense fallback={<ProjectsExplorer rows={rows} facets={facets} initial={EMPTY_FILTERS} interactive={false} />}>
        <ProjectsExplorerFromUrl rows={rows} facets={facets} />
      </Suspense>
    </div>
  );
}
