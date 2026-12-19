export const dynamic = "force-static";

import { getPolicies } from "@/lib/data";
import { jsonDownload } from "@/lib/export";

/** Static at build time → served as a prerendered file. */
export async function GET() {
  return jsonDownload("policies", getPolicies());
}
