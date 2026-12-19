import { ExternalLink } from "lucide-react";
import { getNews } from "@/lib/news";

const DAY = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** Three latest SMR headlines (World Nuclear News), linking to the original articles. */
export async function LatestNews() {
  const { items } = await getNews();
  const top = items.slice(0, 3);
  if (!top.length) return null;
  return (
    <ul className="grid gap-5 md:grid-cols-3">
      {top.map((n) => (
        <li key={n.id}>
          <a href={n.url} target="_blank" rel="noopener" className="group card flex h-full flex-col overflow-hidden transition-all hover:-translate-y-0.5 hover:border-brand-teal">
            {n.image && (
              <span className="relative block aspect-[16/9] overflow-hidden bg-surface-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- publisher-hosted feed image, credited below */}
                <img src={n.image.url} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                {n.image.credit && <span className="absolute right-0 bottom-0 max-w-full truncate rounded-tl-md bg-black/60 px-2 py-0.5 text-[10px] text-white">Image: {n.image.credit}</span>}
              </span>
            )}
            <span className="flex flex-1 flex-col p-5">
              <span className="text-xs text-muted">
                <time dateTime={n.publishedAt}>{DAY.format(new Date(n.publishedAt))}</time> · {n.publisher}
              </span>
              <span className="mt-1.5 font-semibold leading-snug group-hover:text-link">{n.title}</span>
              <span className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-medium text-link">
                Read article <ExternalLink className="size-3" aria-hidden />
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
