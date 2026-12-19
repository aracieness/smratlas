import Link from "next/link";
import { DATASET_LAST_UPDATED } from "@/data";
import { Logo } from "./Logo";

const COLUMNS = [
  { title: "Explore", links: [["/projects", "Projects"], ["/map", "Interactive map"], ["/designs", "Reactor designs"], ["/reactor-types", "Reactor types"], ["/companies", "Companies"], ["/history", "History"]] },
  { title: "Context", links: [["/countries", "Countries"], ["/policy", "Policy & regulation"], ["/licensing", "Licensing tracker"], ["/agreements", "Agreements & programmes"], ["/updates", "Updates"], ["/news", "News"]] },
  { title: "Open data", links: [["/downloads", "CSV & JSON downloads"], ["/sources", "Sources & documents"], ["/downloads#license", "License & attribution"], ["/downloads#cite", "Cite this data"], ["/rss.xml", "RSS feed"]] },
] as const;

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <Logo size={26} />
            <span className="font-semibold">SMR Atlas</span>
          </div>
          <p className="max-w-xs text-sm text-muted">
            Independent global intelligence on small modular reactors, compiled from IAEA ARIS/PRIS, national regulators and
            official publications.
          </p>
          <p className="text-xs text-muted">
            Data licensed <span className="font-medium text-foreground">CC BY 4.0</span> · Last updated {DATASET_LAST_UPDATED}
            <br />
            Includes data from <a href="https://smrmap.com/" target="_blank" rel="noopener" className="link">SMRMap</a> (CC BY 4.0). Quoted text and linked documents belong to their publishers.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h2 className="mb-3 text-xs font-semibold tracking-wider text-muted uppercase">{col.title}</h2>
            <ul className="space-y-2 text-sm">
              {col.links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="text-foreground/85 transition-colors hover:text-link">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="h-1 bg-[linear-gradient(90deg,var(--brand-blue),var(--brand-sky),var(--brand-teal),var(--brand-emerald))]" />
    </footer>
  );
}
