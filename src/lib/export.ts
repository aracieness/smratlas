import { DATASET_LAST_UPDATED, SMRMAP_META } from "@/data";

export const LICENSE_URL = "https://creativecommons.org/licenses/by/4.0/";

/** JSON download wrapped in a small metadata envelope (license, attribution, version). */
export function jsonDownload(name: string, data: unknown[]) {
  const body = {
    dataset: `SMR Atlas — ${name}`,
    source: "https://smratlas.com",
    license: "CC BY 4.0",
    license_url: LICENSE_URL,
    attribution: "SMR Atlas (smratlas.com). Includes data from SMRMap (smrmap.com), CC BY 4.0.",
    upstream: {
      name: SMRMAP_META.datasetName,
      url: SMRMAP_META.source,
      license: SMRMAP_META.license,
      build_date: SMRMAP_META.buildDate,
      notices: SMRMAP_META.attribution,
    },
    last_updated: DATASET_LAST_UPDATED,
    count: data.length,
    data,
  };
  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `inline; filename="smr-atlas-${name}.json"`,
      Link: `<${LICENSE_URL}>; rel="license"`,
      "Access-Control-Allow-Origin": "*",
    },
  });
}
