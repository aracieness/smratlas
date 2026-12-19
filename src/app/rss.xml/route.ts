export const dynamic = "force-static";

import { DATASET_LAST_UPDATED } from "@/data";
import { getFeedItems } from "@/lib/feed";
import { CATEGORY_META } from "@/lib/categories";

const BASE = "https://smratlas.com";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** RFC 822 date; quarter ("2026-Q3") and decade ("2030s") dates fall back to their first day. */
const rfc822 = (iso: string) => {
  const q = /^(\d{4})-Q([1-4])$/.exec(iso);
  const norm = q ? `${q[1]}-${String((Number(q[2]) - 1) * 3 + 1).padStart(2, "0")}-01` : /^\d{4}s?$/.test(iso) ? `${iso.slice(0, 4)}-01-01` : iso.length === 7 ? `${iso}-01` : iso;
  return new Date(`${norm}T12:00:00Z`).toUTCString();
};

/** RSS 2.0 feed of dataset updates — prerendered at build time. */
export async function GET() {
  const items = getFeedItems()
    .slice(0, 60)
    .map(
      (u) => `    <item>
      <title>${esc(u.title)}</title>
      <link>${BASE}${u.href ?? `/updates#${u.slug}`}</link>
      <guid isPermaLink="false">smratlas-update-${u.slug}</guid>
      <pubDate>${rfc822(u.date)}</pubDate>
      <category>${esc(CATEGORY_META[u.category].label)}</category>
      <description>${esc(`${u.summary}${u.sourceUrl ? ` Source: ${u.sourcePublisher} — ${u.sourceUrl}` : ""}`)}</description>
    </item>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>SMR Atlas — Updates</title>
    <link>${BASE}/updates</link>
    <atom:link href="${BASE}/rss.xml" rel="self" type="application/rss+xml" />
    <description>Dated, sourced updates on small modular reactor projects worldwide.</description>
    <language>en</language>
    <copyright>CC BY 4.0 — SMR Atlas; includes SMRMap data (CC BY 4.0)</copyright>
    <lastBuildDate>${rfc822(DATASET_LAST_UPDATED)}</lastBuildDate>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
