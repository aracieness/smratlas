import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { breadcrumbLd } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";

/** Shared header + two-column body for imported record detail pages (agreements, policies). */
export function RecordShell({
  crumbs,
  color,
  badges,
  title,
  subtitle,
  children,
  aside,
}: {
  crumbs: { href: string; label: string }[];
  color: string;
  badges?: ReactNode;
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <article>
      <JsonLd data={breadcrumbLd([crumbs[0], { href: crumbs[crumbs.length - 1].href, label: title }])} />
      <header className="border-b border-border" style={{ backgroundImage: `linear-gradient(180deg, color-mix(in srgb, ${color} 11%, transparent), transparent 85%)` }}>
        <div className="mx-auto max-w-7xl px-4 pt-8 pb-10 sm:px-6">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-xs text-muted">
            {crumbs.map((c, i) => (
              <span key={c.href} className="inline-flex items-center gap-1">
                {i > 0 && <ChevronRight className="size-3" aria-hidden />}
                <Link href={c.href} className="hover:text-link">{c.label}</Link>
              </span>
            ))}
          </nav>
          {badges && <div className="mt-5 flex flex-wrap items-center gap-2">{badges}</div>}
          <h1 className="mt-3 max-w-4xl text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
          {subtitle && <div className="mt-2 text-muted">{subtitle}</div>}
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-10">{children}</div>
        {aside && <aside className="space-y-6">{aside}</aside>}
      </div>
    </article>
  );
}

export function Pill({ color, children }: { color: string; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold" style={{ backgroundColor: `color-mix(in srgb, ${color} 15%, var(--surface))` }}>
      <span className="size-2 rounded-full" style={{ backgroundColor: color }} aria-hidden />
      {children}
    </span>
  );
}

export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-lg font-semibold">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}
