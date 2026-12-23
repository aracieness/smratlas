/**
 * News pipeline core (pure functions, no data imports): RSS parsing, SMR relevance,
 * tagging, de-duplication and the deterministic fallback summary.
 *
 * Content policy: only feed metadata (title, link, date, section, image + credit) is
 * stored and shown. The publisher's full text (wnn:fullText) and teaser are used only
 * in memory for relevance, tagging and as input to an original summary — never stored
 * or republished.
 */
import type { CountryCode, NewsItem } from "@/types/smr";

export const WNN = {
  publisher: "World Nuclear News",
  feeds: ["https://www.world-nuclear-news.org/rss", "https://world-nuclear-news.org/rss"],
  home: "https://www.world-nuclear-news.org/",
  userAgent: "Mozilla/5.0 (compatible; SMRAtlasBot/0.1)",
} as const;

/** One parsed RSS item, transient (contains publisher text — do not persist). */
export interface FeedItem {
  title: string;
  url: string;
  publishedAt: string;
  description: string;
  fullText: string;
  section?: string;
  image?: { url: string; credit?: string };
}

/** Lookup tables built from the dataset (see lib/news.ts). */
export interface Lexicon {
  designs: { slug: string; terms: string[] }[];
  companies: { slug: string; terms: string[]; developer: boolean }[];
  projects: { slug: string; terms: string[] }[];
  countries: { code: CountryCode; terms: string[] }[];
}

/* ---------------- parsing ---------------- */

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", hellip: "…" };
const decode = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
const stripCdata = (s: string) => s.replace(/^\s*<!\[CDATA\[/, "").replace(/\]\]>\s*$/, "");
const stripTags = (s: string) => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const field = (xml: string, tag: string) => {
  const m = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i").exec(xml);
  return m ? decode(stripCdata(m[1])).trim() : "";
};

/** Canonical article URL: https, no query/hash, no trailing slash, lower-case host. */
export function canonicalUrl(u: string) {
  try {
    const url = new URL(u.trim());
    url.protocol = "https:";
    url.hash = "";
    url.search = "";
    url.hostname = url.hostname.toLowerCase().replace(/^world-nuclear-news\.org$/, "www.world-nuclear-news.org");
    return url.toString().replace(/\/$/, "");
  } catch {
    return u.trim();
  }
}

/** True only for https links on the publisher's own site: feed content is untrusted and ends up in links and images. */
export function isPublisherUrl(u: string) {
  try {
    const { protocol, hostname, username, port } = new URL(u);
    return protocol === "https:" && !username && !port && /^(?:[a-z0-9-]+\.)?world-nuclear-news\.org$/.test(hostname);
  } catch {
    return false;
  }
}

/** Stable short id from the canonical URL (FNV-1a, 52-bit, base36). */
export function newsId(url: string) {
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (const ch of canonicalUrl(url)) {
    const c = ch.codePointAt(0)!;
    h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
    h2 = Math.imul(h2 ^ c, 2246822519) >>> 0;
  }
  return `wnn-${h1.toString(36)}${(h2 & 0xfffff).toString(36)}`;
}

export function parseRss(xml: string): FeedItem[] {
  const items: FeedItem[] = [];
  for (const m of xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)) {
    const x = m[1];
    const title = stripTags(field(x, "title"));
    const link = field(x, "link") || field(x, "guid");
    if (!title || !isPublisherUrl(canonicalUrl(link))) continue;
    const date = new Date(field(x, "pubDate") || field(x, "dc:date"));
    const imageUrl = field(x, "wnn:articleImage").replace(/^http:/, "https:");
    // Keep only the credit holder ("(Image: X-energy)" → "X-energy"), not the publisher's caption.
    const citation = field(x, "wnn:articleImageCitation");
    const credit = (/\(\s*(?:Image|Photo|Picture)s?\s*:\s*([^)]+)\)/i.exec(citation)?.[1] ?? (citation.length <= 40 ? citation.replace(/^\(|\)$/g, "") : "")).trim();
    items.push({
      title,
      url: canonicalUrl(link),
      publishedAt: Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString(),
      description: stripTags(field(x, "description")),
      fullText: stripTags(field(x, "wnn:fullText") || field(x, "content:encoded")),
      section: stripTags(field(x, "wnn:section")) || undefined,
      image: isPublisherUrl(imageUrl) ? { url: imageUrl, ...(credit ? { credit } : {}) } : undefined,
    });
  }
  return items;
}

/* ---------------- relevance + tagging ---------------- */

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const termRe = (t: string) => new RegExp(`(?<![\\p{L}\\p{N}])${esc(t).replace(/\\-|\s+/g, "[-\\s]?")}(?![\\p{L}\\p{N}])`, t === t.toUpperCase() ? "gu" : "giu");
const count = (re: RegExp, s: string) => (s.match(re) ?? []).length;

const STRONG: [string, RegExp][] = [
  ["small modular reactor", /small[-\s]modular[-\s]reactors?/giu],
  ["SMR", /(?<![\p{L}\p{N}])SMRs?(?![\p{L}\p{N}])/gu],
  ["microreactor", /micro[-\s]?reactors?/giu],
  ["modular reactor", /(?<!small[-\s])modular\s+reactors?/giu],
];

const TOPICS: [string, RegExp][] = [
  ["licensing", /licen[cs]|permit|design review|certificat|regulator|\bNRC\b|\bCNSC\b|\bONR\b|generic design assessment/giu],
  ["construction", /construction|first concrete|groundbreaking|excavat|site preparation|basemat/giu],
  ["operation", /criticality|grid connection|connected to the grid|commercial operation|fuel load|start-?up/giu],
  ["fuel", /\bfuel\b|HALEU|TRISO|enrichment|uranium/giu],
  ["financing", /\bfund|financ|investment|\bloan|grant|\bIPO\b|SPAC|shares\b|equity/giu],
  ["agreements", /agreement|memorandum|\bMoU\b|partnership|collaborat|contract|teaming/giu],
  ["policy", /\bpolicy|legislation|\bbill\b|government|strategy|roadmap|programme|program\b/giu],
  ["supply chain", /supply chain|manufactur|forging|component|factory|fabricat/giu],
  ["data centres", /data cent(?:er|re)s?|hyperscale|artificial intelligence|\bAI\b/giu],
  ["siting", /site selection|siting|feasibility|candidate site|host communit/giu],
];

/** Precompiled matchers for a lexicon (build once per run). */
export function compileLexicon(lex: Lexicon) {
  const compile = <T extends { terms: string[] }>(rows: T[]) => rows.map((r) => ({ ...r, res: r.terms.map(termRe) }));
  return { designs: compile(lex.designs), companies: compile(lex.companies), projects: compile(lex.projects), countries: compile(lex.countries) };
}
export type CompiledLexicon = ReturnType<typeof compileLexicon>;

export interface Assessment {
  relevant: boolean;
  score: number;
  matched: string[];
  tags: NewsItem["tags"];
}

/**
 * Scores SMR relevance: a strong term or SMR design in the title/teaser counts 3,
 * each mention in the body counts 1; relevant at >= 3.
 */
export function assess(item: FeedItem, lex: CompiledLexicon): Assessment {
  const head = `${item.title}. ${item.description}`;
  const body = item.fullText;
  const all = `${head} ${body}`;
  let score = 0;
  const matched = new Set<string>();
  for (const [label, re] of STRONG) {
    const h = count(re, head), b = count(re, body);
    if (h || b) matched.add(label);
    score += h * 3 + b;
  }
  const n = (r: { res: RegExp[] }, s: string) => r.res.reduce((k, re) => k + count(re, s), 0);
  // Mentioned in the headline/teaser, or at least `min` times in the body.
  const hits = <T extends { res: RegExp[] }>(rows: T[], min = 2) => rows.filter((r) => n(r, head) > 0 || n(r, body) >= min);
  const designs = hits(lex.designs, 1);
  for (const d of designs) {
    const h = d.res.reduce((n, re) => n + count(re, head), 0), b = d.res.reduce((n, re) => n + count(re, body), 0);
    score += h * 3 + b;
    matched.add(d.terms[0]);
  }
  const companies = hits(lex.companies);
  // An SMR developer in the headline adds weight, but cannot qualify an article alone.
  for (const c of companies.filter((c) => c.developer)) if (n(c, head) > 0) {
    score += 1;
    matched.add(c.terms[0]);
  }
  const strongOrDesign = designs.length > 0 || STRONG.some(([, re]) => count(re, all) > 0);
  const topics = TOPICS.map(([t, re]) => ({ t, h: count(re, head), b: count(re, body) }))
    .filter((x) => x.h >= 1 || x.b >= 2)
    .sort((a, b) => b.h * 3 + b.b - (a.h * 3 + a.b))
    .map((x) => x.t)
    .slice(0, 4);
  return {
    relevant: strongOrDesign && score >= 3,
    score,
    matched: [...matched],
    tags: {
      countries: hits(lex.countries).map((c) => c.code).slice(0, 5),
      companies: companies.map((c) => c.slug).slice(0, 8),
      designs: designs.map((d) => d.slug).slice(0, 6),
      projects: hits(lex.projects).map((p) => p.slug).slice(0, 6),
      topics,
    },
  };
}

/* ---------------- summaries ---------------- */

const list = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

/**
 * Deterministic, original one-sentence summary built only from tags (no publisher
 * wording). Used when no LLM credentials are configured.
 */
export function templateSummary(tags: NewsItem["tags"], names: { designs: string[]; companies: string[]; countries: string[] }, publisher: string = WNN.publisher) {
  const topic = tags.topics.length ? `${list(tags.topics.slice(0, 2))} news` : "SMR news";
  const who = [...names.designs.slice(0, 2).map((d) => `the ${d} design`), ...names.companies.slice(0, 2)];
  const where = names.countries.slice(0, 3);
  return `${publisher} report: ${topic}${who.length ? ` involving ${list(who)}` : ""}${where.length ? ` (${list(where)})` : ""}. Open the original article for the full story.`;
}

/** Longest run of consecutive words shared by `a` and `b` (copy check for LLM output). */
export function longestSharedRun(a: string, b: string) {
  const words = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean);
  const A = words(a), B = words(b);
  const grams = new Set<string>();
  const N = 8;
  for (let i = 0; i + N <= B.length; i++) grams.add(B.slice(i, i + N).join(" "));
  let best = 0;
  for (let i = 0; i + N <= A.length; i++) if (grams.has(A.slice(i, i + N).join(" "))) best = N;
  return best;
}

/** Merge new items into an archive: de-duplicates by canonical URL (and exact title), keeps first-seen and LLM summaries. */
export function mergeNews(archive: NewsItem[], incoming: NewsItem[]) {
  const byId = new Map(archive.map((n) => [n.id, n]));
  const titles = new Set(archive.map((n) => n.title.toLowerCase()));
  let added = 0;
  for (const n of incoming) {
    const old = byId.get(n.id);
    if (old) {
      byId.set(n.id, {
        ...n,
        firstSeen: old.firstSeen,
        ...(old.summaryMethod === "llm" && n.summaryMethod !== "llm" ? { summary: old.summary, summaryMethod: old.summaryMethod } : {}),
      });
    } else if (!titles.has(n.title.toLowerCase())) {
      byId.set(n.id, n);
      titles.add(n.title.toLowerCase());
      added++;
    }
  }
  return { items: [...byId.values()].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)), added };
}
