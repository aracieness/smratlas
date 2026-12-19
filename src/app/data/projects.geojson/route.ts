export const dynamic = "force-static";

import { getProjects } from "@/lib/data";
import { toRow } from "@/lib/rows";
import { DATASET_LAST_UPDATED } from "@/data";
import { LICENSE_URL } from "@/lib/export";

/** Project locations as a GeoJSON FeatureCollection (points), for GIS tools. */
export async function GET() {
  const fc = {
    type: "FeatureCollection",
    name: "smr-atlas-projects",
    license: "CC BY 4.0",
    attribution: "SMR Atlas (smratlas.com)",
    last_updated: DATASET_LAST_UPDATED,
    features: getProjects().map((p) => {
      const r = toRow(p);
      return {
        type: "Feature",
        geometry: { type: "Point", coordinates: [r.lng, r.lat] },
        properties: {
          slug: r.slug,
          name: r.name,
          stage: r.stageLabel,
          country: r.countryName,
          site: r.site,
          design: r.designName,
          family: r.familyLabel,
          units: r.units,
          total_net_mwe: r.capacityMWe,
          url: `https://smratlas.com/projects/${r.slug}`,
        },
      };
    }),
  };
  return new Response(JSON.stringify(fc), {
    headers: {
      "Content-Type": "application/geo+json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="smr-atlas-projects.geojson"',
      Link: `<${LICENSE_URL}>; rel="license"`,
      "Access-Control-Allow-Origin": "*",
    },
  });
}
