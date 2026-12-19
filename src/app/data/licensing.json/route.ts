export const dynamic = "force-static";

import { getRegulatoryActions } from "@/lib/data";
import { jsonDownload } from "@/lib/export";

/** Static at build time → served as a prerendered file. */
export async function GET() {
  return jsonDownload("licensing", getRegulatoryActions());
}
