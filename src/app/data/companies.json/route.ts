export const dynamic = "force-static";

import { getCompanies } from "@/lib/data";
import { jsonDownload } from "@/lib/export";

/** Static at build time → served as a prerendered file. */
export async function GET() {
  return jsonDownload("companies", getCompanies());
}
