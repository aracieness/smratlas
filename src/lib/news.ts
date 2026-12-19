/**
 * Server-side news access: archive (committed JSON, filled by scripts/sync-news.ts)
 * merged with a read of the publisher's RSS feed at build time. The site is a
 * static export: the news-sync workflow rebuilds it whenever the archive changes.
 */
import archive from "@/data/news/wnn-archive.json";
import type { NewsItem } from "@/types/smr";
import { mergeNews, parseRss } from "./news-core";
import { fetchFeed, toNewsItem } from "./news-build";

export { tagNames } from "./news-build";

type Live = { items: NewsItem[]; checkedAt: string; ok: boolean };
let live: Promise<Live> | undefined;
/** Live layer: one feed read per build process, shared by every page. Never throws. */
const getLiveNews = () => (live ??= readFeed());

async function readFeed(): Promise<Live> {
  const checkedAt = new Date().toISOString();
  try {
    const { xml } = await fetchFeed();
    const items = parseRss(xml).flatMap((f) => toNewsItem(f, checkedAt) ?? []);
    return { items, checkedAt, ok: true };
  } catch {
    return { items: [], checkedAt, ok: false };
  }
}

export const NEWS_ARCHIVE = archive as { source: string; publisher: string; updatedAt: string | null; items: NewsItem[] };

/** Archive + live feed, de-duplicated, newest first. */
export async function getNews() {
  const live = await getLiveNews();
  const { items } = mergeNews(NEWS_ARCHIVE.items, live.items);
  return { items, liveOk: live.ok, checkedAt: live.checkedAt, archiveUpdatedAt: NEWS_ARCHIVE.updatedAt };
}

export const newsFor = async (k: keyof NewsItem["tags"], v: string, limit = 4) => (await getNews()).items.filter((n) => (n.tags[k] as string[]).includes(v)).slice(0, limit);
