export const dynamic = "force-static";

import { getProjects } from "@/lib/data";
import { projectsToCsv } from "@/lib/csv";

/** Static at build time (no runtime data) → served as a prerendered file. */
export async function GET() {
  return new Response(projectsToCsv(getProjects()), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="smr-atlas-projects.csv"',
      Link: '<https://creativecommons.org/licenses/by/4.0/>; rel="license"',
    },
  });
}
