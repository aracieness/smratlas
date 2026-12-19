export const dynamic = "force-static";

import { SOURCE_RECORDS } from "@/data";
import { sourceClassLabel } from "@/lib/labels";
import type { ListItem } from "@/components/ui/FilterableList";

/**
 * Lazy payload for the /sources directory (2.5k entries, too large to inline in the page).
 * Static at build time. Items keep the raw fields (url, publisher, class, dates) for reuse.
 */
export async function GET() {
  const items: (ListItem & { url: string; publisher: string; sourceClass: string; accessed?: string; date?: string })[] = SOURCE_RECORDS.map((s) => {
    const host = (() => {
      try {
        return new URL(s.url).hostname.replace(/^www\./, "");
      } catch {
        return "";
      }
    })();
    return {
      id: s.id,
      href: s.url,
      external: true,
      title: s.title,
      kicker: `${s.publisher} · ${sourceClassLabel(s.sourceClass)}`,
      meta: [host, s.date ? `Published ${s.date.date}` : "", s.accessed ? `Accessed ${s.accessed}` : ""].filter(Boolean).join(" · "),
      sort: s.date?.date ?? s.accessed,
      facets: { class: [s.sourceClass], year: [s.date?.date.slice(0, 4) ?? "undated"] },
      url: s.url,
      publisher: s.publisher,
      sourceClass: s.sourceClass,
      accessed: s.accessed,
      date: s.date?.date,
    };
  });
  return Response.json(items, { headers: { "Access-Control-Allow-Origin": "*" } });
}
