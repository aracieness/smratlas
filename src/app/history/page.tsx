import type { Metadata } from "next";
import Link from "next/link";
import { DATASET_LAST_UPDATED, STAGES } from "@/data";
import { getCountryByCode, getDevelopments, getProject } from "@/lib/data";
import { EVENT_TYPE_COLOR, eventTypeLabel } from "@/lib/labels";
import { formatDate } from "@/lib/rows-core";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "SMR History — Project Developments Year by Year",
  description:
    "A dated, sourced history of small modular reactor projects: announcements, contracts, regulatory steps, construction starts, first criticality, grid connection and cancellations, year by year.",
  alternates: { canonical: "/history" },
};

export default function HistoryPage() {
  const devs = getDevelopments().filter((d) => d.date.basis !== "planned" && d.date.basis !== "target");
  const planned = getDevelopments().filter((d) => d.date.basis === "planned" || d.date.basis === "target");
  const years = [...new Set(devs.map((d) => d.date.date.slice(0, 4)))].sort().reverse();
  const counts = years.map((y) => [y, devs.filter((d) => d.date.date.startsWith(y)).length] as const);
  const max = Math.max(...counts.map(([, n]) => n));
  const types = [...new Set(devs.map((d) => d.eventType))].map((t) => [t, devs.filter((d) => d.eventType === t).length] as const).sort((a, b) => b[1] - a[1]);

  const Event = ({ d }: { d: (typeof devs)[number] }) => {
    const p = getProject(d.projectSlug);
    const country = p ? getCountryByCode(p.countryCode) : undefined;
    return (
      <li className="relative pb-5 pl-6 last:pb-0">
        <span className="absolute top-1.5 -left-[7px] size-3 rounded-full ring-4 ring-background" style={{ backgroundColor: EVENT_TYPE_COLOR[d.eventType] ?? "var(--brand-sky)" }} aria-hidden />
        <p className="text-xs text-muted">
          <time dateTime={d.date.date}>{formatDate(d.date.date)}</time> · {eventTypeLabel(d.eventType)}
          {country && ` · ${country.name}`}
        </p>
        <p className="font-medium">{d.name}</p>
        <p className="mt-0.5 line-clamp-2 text-sm text-muted">{d.summary}</p>
        {p && (
          <Link href={`/projects/${p.slug}`} className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium hover:text-link">
            <span className="size-2 rounded-full" style={{ backgroundColor: STAGES[p.stage].color }} aria-hidden />
            {p.name}
          </Link>
        )}
      </li>
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <PageHeader
        kicker="History"
        title="SMR developments, year by year"
        description={`${devs.length} dated, sourced project developments from ${years.at(-1)} to ${years[0]}, plus ${planned.length} announced targets.`}
        updated={DATASET_LAST_UPDATED}
      />

      <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <nav aria-label="Years" className="card p-4">
            <h2 className="mb-2 text-xs font-semibold tracking-wider text-muted uppercase">Jump to year</h2>
            <ul className="space-y-1">
              {counts.map(([y, n]) => (
                <li key={y}>
                  <a href={`#y${y}`} className="group flex items-center gap-2 text-sm">
                    <span className="w-10 font-medium tabular-nums group-hover:text-link">{y}</span>
                    <span className="h-2 rounded-full bg-brand-teal/70" style={{ width: `${Math.max(4, (n / max) * 100)}%` }} aria-hidden />
                    <span className="text-xs text-muted tabular-nums">{n}</span>
                  </a>
                </li>
              ))}
              {planned.length > 0 && (
                <li className="border-t border-border pt-1">
                  <a href="#planned" className="text-sm font-medium hover:text-link">Planned targets</a>
                </li>
              )}
            </ul>
          </nav>
          <div className="card mt-4 p-4">
            <h2 className="mb-2 text-xs font-semibold tracking-wider text-muted uppercase">Event types</h2>
            <ul className="space-y-1 text-xs">
              {types.map(([t, n]) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="size-2 rounded-full" style={{ backgroundColor: EVENT_TYPE_COLOR[t] ?? "var(--brand-sky)" }} aria-hidden />
                  <span className="flex-1">{eventTypeLabel(t)}</span>
                  <span className="text-muted tabular-nums">{n}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div className="min-w-0 space-y-10">
          {years.map((y) => (
            <section key={y} id={`y${y}`} aria-labelledby={`yh${y}`} className="scroll-mt-24">
              <h2 id={`yh${y}`} className="mb-4 flex items-baseline gap-3 text-2xl font-semibold tracking-tight">
                {y} <span className="text-sm font-normal text-muted">{devs.filter((d) => d.date.date.startsWith(y)).length} developments</span>
              </h2>
              <ol className="ml-2 border-l-2 border-border">
                {devs.filter((d) => d.date.date.startsWith(y)).map((d) => <Event key={d.slug} d={d} />)}
              </ol>
            </section>
          ))}
          {planned.length > 0 && (
            <section id="planned" aria-labelledby="plh" className="scroll-mt-24">
              <h2 id="plh" className="mb-1 text-2xl font-semibold tracking-tight">Planned targets</h2>
              <p className="mb-4 text-sm text-muted">Announced target dates — not achieved events.</p>
              <ol className="ml-2 border-l-2 border-dashed border-border">
                {[...planned].reverse().map((d) => <Event key={d.slug} d={d} />)}
              </ol>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
