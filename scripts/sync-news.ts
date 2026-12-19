/**
 * World Nuclear News → SMR Atlas news archive.   Run: npm run news:sync
 *
 *  1. Reads the publisher's public RSS feed (falls back to the alternate host).
 *  2. Keeps SMR / microreactor / SMR-design articles (score in lib/news-core.ts).
 *  3. Tags countries, companies, designs, projects and topics from the dataset.
 *  4. Writes an ORIGINAL summary:
 *       - with Claude when ANTHROPIC_API_KEY / ANTHROPIC_AUTH_TOKEN is set
 *         (output is rejected if it shares an 8-word run with the publisher text);
 *       - otherwise a deterministic template built from the tags only.
 *  5. Merges into src/data/news/wnn-archive.json (de-duplicated by canonical URL,
 *     never deletes — the archive grows over time).
 *
 * Stored per article: title, link, date, section, image URL + credit, tags and our
 * summary. The publisher's full text is only held in memory for steps 2–4.
 *
 * Flags: --dry (no write)  --resummarize (retry LLM summaries for template items in the feed)
 */
import { readFileSync, writeFileSync } from "node:fs";
import Anthropic from "@anthropic-ai/sdk";
import { longestSharedRun, mergeNews, parseRss, WNN, type FeedItem } from "../src/lib/news-core";
import { fetchFeed, tagNames, toNewsItem } from "../src/lib/news-build";
import type { NewsItem } from "../src/types/smr";

const ARCHIVE = "src/data/news/wnn-archive.json";
const args = new Set(process.argv.slice(2));
const DRY = args.has("--dry");
const RESUMMARIZE = args.has("--resummarize");
const useLLM = Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN) && !args.has("--no-llm");

const SUMMARY_SCHEMA = {
  type: "object",
  properties: { summary: { type: "string", description: "2–3 sentence original summary, at most 70 words." } },
  required: ["summary"],
  additionalProperties: false,
} as const;

const SYSTEM = `You write short news summaries for SMR Atlas, a reference site on small modular reactors.
Write an original summary of the article in your own words: 2-3 sentences, at most 70 words, neutral and factual.
State who did what, where, and why it matters for SMR deployment. Use only facts stated in the article.
Do not quote the article and do not reuse its sentences or distinctive phrases. No headline, no preamble.`;

let client: Anthropic | null = null;

async function llmSummary(f: FeedItem): Promise<string | null> {
  client ??= new Anthropic();
  try {
    const res = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 2000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: SYSTEM,
      output_config: { effort: "low", format: { type: "json_schema", schema: SUMMARY_SCHEMA } },
      messages: [
        {
          role: "user",
          content: `Title: ${f.title}\nPublished: ${f.publishedAt}\nTeaser: ${f.description}\n\nArticle:\n${f.fullText || f.description}`,
        },
      ],
    });
    if (res.stop_reason === "refusal" || res.stop_reason === "max_tokens") return null;
    const text = res.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
    const summary = String((JSON.parse(text) as { summary?: unknown }).summary ?? "").trim();
    if (!summary || summary.split(/\s+/).length > 90) return null;
    // Originality guard: reject output that copies an 8-word run from the publisher text.
    if (longestSharedRun(summary, `${f.title} ${f.description} ${f.fullText}`) >= 8) return null;
    return summary;
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) console.warn("  ! rate limited — using template");
    else if (e instanceof Anthropic.AuthenticationError) console.warn("  ! Claude credentials rejected — using template");
    else if (e instanceof Anthropic.APIError) console.warn(`  ! Claude API error ${e.status} — using template`);
    else console.warn(`  ! summary failed (${(e as Error).message}) — using template`);
    return null;
  }
}

async function main() {
  const file = JSON.parse(readFileSync(ARCHIVE, "utf8")) as { items: NewsItem[] } & Record<string, unknown>;
  const known = new Map(file.items.map((n) => [n.id, n]));

  let feed;
  try {
    feed = await fetchFeed();
  } catch (e) {
    // Never fail the scheduled job on a feed outage: keep the archive, report, exit 0.
    console.error(`✗ RSS unavailable (${(e as Error).message}). Archive unchanged (${file.items.length} items).`);
    return;
  }

  const parsed = parseRss(feed.xml);
  const now = new Date().toISOString();
  const incoming: NewsItem[] = [];
  for (const f of parsed) {
    const item = toNewsItem(f, now);
    if (!item) continue;
    const old = known.get(item.id);
    const wantLLM = useLLM && (!old || (RESUMMARIZE && old.summaryMethod !== "llm"));
    if (wantLLM) {
      const s = await llmSummary(f);
      if (s) Object.assign(item, { summary: s, summaryMethod: "llm" as const });
    }
    incoming.push(item);
  }

  const { items, added } = mergeNews(file.items, incoming);
  const relevant = incoming.length;
  console.log(
    `✓ ${WNN.publisher}: ${parsed.length} feed items, ${relevant} SMR-relevant, ${added} new · archive ${items.length} · summaries: ${useLLM ? "Claude" : "template (no ANTHROPIC credentials)"} · ${feed.url}`,
  );
  for (const n of incoming.slice(0, 12)) {
    const names = tagNames(n.tags);
    console.log(`  · ${n.publishedAt.slice(0, 10)} ${n.title}\n      [${n.matched.join(", ")}] ${[...names.designs, ...names.countries].join(", ")}`);
  }
  if (DRY) return console.log("  (dry run — nothing written)");
  // Leave the file untouched when nothing changed, so the scheduled job makes no empty commits.
  if (JSON.stringify(items) === JSON.stringify(file.items)) return console.log("  (archive unchanged — nothing written)");
  writeFileSync(ARCHIVE, JSON.stringify({ ...file, source: feed.url, updatedAt: now, items }, null, 2) + "\n");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
