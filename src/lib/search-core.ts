/** Client-safe search types + ranking (no data imports, so it does not bloat client bundles). */
export type SearchKind = "project" | "design" | "company" | "country";

export interface SearchItem {
  kind: SearchKind;
  title: string;
  subtitle: string;
  href: string;
  /** Accent dot color (stage color for projects). */
  color: string;
  /** Lower-cased haystack: name, aliases, site, country, design, family… */
  terms: string;
}

export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

/** Ranks: title prefix > word prefix > substring. Every query token must match. */
export function searchIndex(index: SearchItem[], query: string, limit = 8): SearchItem[] {
  const tokens = norm(query).split(/\s+/).filter(Boolean);
  if (!tokens.length) return [];
  const scored: { item: SearchItem; score: number }[] = [];
  for (const item of index) {
    let score = 0;
    const title = norm(item.title);
    for (const t of tokens) {
      if (title.startsWith(t)) score += 4;
      else if (new RegExp(`(^|[\\s(/-])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(item.terms)) score += 2;
      else if (item.terms.includes(t)) score += 1;
      else {
        score = 0;
        break;
      }
    }
    if (score) scored.push({ item, score: score + (item.kind === "project" ? 0.5 : 0) });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.item);
}
