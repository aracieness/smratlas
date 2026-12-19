import type { Metadata } from "next";
import Link from "next/link";
import { Info, Rss } from "lucide-react";
import { getCompany, getCountryByCode, getDesign, getProject } from "@/lib/data";
import { getNews } from "@/lib/news";
import { PageHeader } from "@/components/ui/PageHeader";
import { NewsBrowser, type NewsCard } from "@/components/news/NewsBrowser";

export const metadata: Metadata = {
  title: "SMR News — Small Modular Reactor Headlines",
  description:
    "The latest small modular reactor and microreactor headlines from World Nuclear News, tagged by country, company, design and topic, with short original summaries and links to the full articles.",
  alternates: { canonical: "/news" },
};

export default async function NewsPage() {
  const { items, liveOk, checkedAt, archiveUpdatedAt } = await getNews();
  const cards: NewsCard[] = items.map((n) => ({
    id: n.id,
    title: n.title,
    url: n.url,
    publisher: n.publisher,
    publishedAt: n.publishedAt,
    section: n.section,
    image: n.image,
    summary: n.summary,
    summaryMethod: n.summaryMethod,
    topics: n.tags.topics,
    countries: n.tags.countries.map((code) => {
      const c = getCountryByCode(code);
      return { code, name: c?.name ?? code, slug: c?.slug };
    }),
    designs: n.tags.designs.flatMap((s) => {
      const d = getDesign(s);
      return d ? [{ slug: s, name: d.name.replace(/\s*\(.*\)$/, "") }] : [];
    }),
    companies: n.tags.companies.flatMap((s) => {
      const c = getCompany(s);
      return c ? [{ slug: s, name: c.shortName ?? c.name }] : [];
    }),
    projects: n.tags.projects.flatMap((s) => {
      const p = getProject(s);
      return p ? [{ slug: s, name: p.shortName }] : [];
    }),
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PageHeader
        kicker="News"
        title="SMR news"
        description="Small modular reactor and microreactor headlines from World Nuclear News, checked automatically and tagged against the SMR Atlas database. Every card links to the original article."
        actions={
          <a href="https://www.world-nuclear-news.org/rss" target="_blank" rel="noopener" className="btn btn-secondary">
            <Rss className="size-4 text-brand-amber" aria-hidden /> Source feed
          </a>
        }
      />
      <NewsBrowser items={cards} />
      <aside className="mt-12 flex gap-3 rounded-xl border border-border bg-surface p-5 text-xs leading-relaxed text-muted">
        <Info className="mt-0.5 size-4 shrink-0 text-brand-teal" aria-hidden />
        <div className="space-y-1.5">
          <p>
            Headlines, dates, links and images come from the public RSS feed of{" "}
            <a href="https://www.world-nuclear-news.org/" target="_blank" rel="noopener" className="link">World Nuclear News</a>; articles, images and their wording belong to the publisher and the credited image owners. SMR Atlas shows only a short original summary — read the full article on the publisher’s site.
          </p>
          <p>
            Articles are selected automatically when they mention small modular reactors, microreactors or a design tracked in the{" "}
            <Link href="/designs" className="link">design database</Link>, and tagged by country, company, design and topic. Feed checked {liveOk ? "live" : "— currently unavailable, showing the archive —"} at{" "}
            <time dateTime={checkedAt}>{checkedAt.slice(0, 16).replace("T", " ")} UTC</time>
            {archiveUpdatedAt && <> · archive updated {archiveUpdatedAt.slice(0, 10)}</>}. For dated, sourced project events see{" "}
            <Link href="/updates" className="link">Updates</Link>.
          </p>
        </div>
      </aside>
    </div>
  );
}
