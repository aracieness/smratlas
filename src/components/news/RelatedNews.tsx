import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { newsFor } from "@/lib/news";
import type { NewsItem } from "@/types/smr";

const DAY = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** "In the news" block: latest tagged WNN articles for a design / company / country / project. */
export async function RelatedNews({ by, value, title = "In the news" }: { by: keyof NewsItem["tags"]; value: string; title?: string }) {
  const items = await newsFor(by, value, 4);
  if (!items.length) return null;
  return (
    <section aria-labelledby={`news-${by}`}>
      <div className="flex items-end justify-between gap-3">
        <h2 id={`news-${by}`} className="text-lg font-semibold">{title}</h2>
        <Link href="/news" className="link text-sm">All SMR news</Link>
      </div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {items.map((n) => (
          <li key={n.id}>
            <a href={n.url} target="_blank" rel="noopener" className="group card flex h-full gap-3 overflow-hidden p-3 hover:border-brand-teal">
              {n.image && (
                // eslint-disable-next-line @next/next/no-img-element -- publisher-hosted feed image, credited on /news
                <img src={n.image.url} alt="" loading="lazy" referrerPolicy="no-referrer" className="size-20 shrink-0 rounded-lg object-cover" />
              )}
              <div className="min-w-0">
                <p className="text-[11px] text-muted">{DAY.format(new Date(n.publishedAt))} · {n.publisher}</p>
                <p className="mt-0.5 line-clamp-3 text-sm font-medium group-hover:text-link">{n.title}</p>
                <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-muted">Read article <ExternalLink className="size-3" aria-hidden /></span>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
