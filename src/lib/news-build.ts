/**
 * Dataset-aware news helpers shared by the site and scripts/sync-news.ts
 * (no Next.js imports, so it runs under plain tsx).
 */
import { companies, countries, designs, projects } from "@/data";
import type { NewsItem } from "@/types/smr";
import { assess, compileLexicon, newsId, templateSummary, WNN, type CompiledLexicon, type FeedItem, type Lexicon } from "./news-core";

const STOP = new Set(["energy", "power", "nuclear", "reactor", "reactors", "fusion", "small", "advanced", "project", "module", "smr", "smrs", "microreactor", "government", "ministry", "university", "national"]);
const usable = (t?: string, min = 4) => !!t && t.length >= min && !STOP.has(t.toLowerCase()) && !/^(unnamed|undisclosed|unspecified|unknown)\b/i.test(t);
const clean = (n: string) => n.replace(/\s*\([^)]*\)\s*/g, " ").replace(/,?\s+(Inc\.?|Ltd\.?|LLC|plc|PLC|Corp\.?|Corporation|Co\.|S\.A\.|AG|GmbH|SE|Limited)$/u, "").trim();
const uniq = (xs: (string | undefined)[]) => [...new Set(xs.filter((x): x is string => !!x))];

const COUNTRY_ALIASES: Record<string, string[]> = {
  US: ["United States", "US", "U.S.", "USA"],
  GB: ["United Kingdom", "UK", "Britain", "England", "Scotland", "Wales"],
  KR: ["South Korea", "Korea"],
  CZ: ["Czech Republic", "Czechia"],
  RU: ["Russia", "Russian Federation"],
  AE: ["United Arab Emirates", "UAE"],
};

export function buildLexicon(): Lexicon {
  return {
    designs: designs
      .map((d) => ({ slug: d.slug, terms: uniq([clean(d.name), ...(d.aliases ?? []).map(clean)]).filter((t) => usable(t)) }))
      .filter((d) => d.terms.length),
    companies: companies
      .map((c) => ({
        slug: c.slug,
        terms: uniq([c.name, clean(c.name), c.shortName]).filter((t) => usable(t, 4)),
        developer: c.roles.includes("vendor") || c.roles.includes("reactor-developer"),
      }))
      .filter((c) => c.terms.length),
    projects: projects
      .map((p) => ({ slug: p.slug, terms: uniq([p.name, p.shortName]).filter((t) => usable(t, 10) && !designs.some((d) => d.name === t)) }))
      .filter((p) => p.terms.length),
    countries: countries.map((c) => ({ code: c.code, terms: COUNTRY_ALIASES[c.code] ?? [c.name] })),
  };
}

let compiled: CompiledLexicon | null = null;
export const lexicon = () => (compiled ??= compileLexicon(buildLexicon()));

/** Display names for tag slugs (used by template summaries and the UI). */
export function tagNames(tags: NewsItem["tags"]) {
  return {
    designs: tags.designs.map((s) => designs.find((d) => d.slug === s)?.name ?? s),
    companies: tags.companies.map((s) => {
      const c = companies.find((x) => x.slug === s);
      return c?.shortName ?? c?.name ?? s;
    }),
    countries: tags.countries.map((c) => countries.find((x) => x.code === c)?.name ?? c),
  };
}

/** Feed item → stored NewsItem (template summary; LLM summaries are added by the sync script). */
export function toNewsItem(f: FeedItem, now = new Date().toISOString()): NewsItem | null {
  const a = assess(f, lexicon());
  if (!a.relevant) return null;
  return {
    id: newsId(f.url),
    title: f.title,
    url: f.url,
    publisher: WNN.publisher,
    publishedAt: f.publishedAt,
    ...(f.section ? { section: f.section } : {}),
    ...(f.image ? { image: f.image } : {}),
    summary: templateSummary(a.tags, tagNames(a.tags)),
    summaryMethod: "template",
    tags: a.tags,
    matched: a.matched,
    firstSeen: now,
  };
}

export async function fetchFeed(): Promise<{ xml: string; url: string }> {
  let lastError: unknown;
  for (const url of WNN.feeds) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": WNN.userAgent, Accept: "application/rss+xml, application/xml;q=0.9" }, signal: AbortSignal.timeout(20_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      const xml = await res.text();
      if (!/<rss|<feed/i.test(xml)) throw new Error(`Not a feed: ${url}`);
      return { xml, url };
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError;
}

