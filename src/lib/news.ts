/**
 * Server-side news access: archive (committed JSON, filled by scripts/sync-news.ts)
 * merged with a live, hourly-cached read of the publisher's RSS feed.
 */
import { cacheLife } from "next/cache";
import archive from "@/data/news/wnn-archive.json";
import type { NewsItem } from "@/types/smr";
import { mergeNews, parseRss } from "./news-core";
import { fetchFeed, toNewsItem } from "./news-build";

export { tagNames } from "./news-build";

/** Live layer: re-reads the RSS feed at most hourly (Cache Components). Never throws. */
async function getLiveNews(): Promise<{ items: NewsItem[]; checkedAt: string; ok: boolean }> {
  "use cache";
  cacheLife("hours");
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
