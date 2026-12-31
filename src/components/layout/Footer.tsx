import Link from "next/link";
import { DATASET_LAST_UPDATED } from "@/data";
import { Logo } from "./Logo";
import { LINKEDIN_URL, LinkedInIcon } from "./LinkedIn";

const COLUMNS = [
  { title: "Explore", links: [["/what-is-an-smr", "What is an SMR?"], ["/projects", "Projects"], ["/smr-status", "SMR status"], ["/smrs-in-2026", "SMRs in 2026"], ["/map", "Interactive map"], ["/designs", "Reactor designs"], ["/compare-smr-designs", "Compare designs"], ["/reactor-types", "Reactor types"], ["/companies", "Companies"], ["/history", "History"]] },
  { title: "Context", links: [["/countries", "Countries"], ["/policy", "Policy & regulation"], ["/licensing", "Licensing tracker"], ["/agreements", "Agreements & programmes"], ["/updates", "Updates"], ["/news", "News"]] },
  { title: "About", links: [["/sources", "Sources & documents"], ["/contact", "Contact"], ["/privacy", "Privacy"], ["/rss.xml", "RSS feed"]] },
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
            Last updated {DATASET_LAST_UPDATED}
            <br />
            <a href="mailto:info@smratlas.com" className="link">info@smratlas.com</a>
            <br />
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1.5 text-foreground/85 hover:text-link">
              <LinkedInIcon className="size-3.5 text-[#0a66c2]" />
              Follow us on LinkedIn
            </a>
            <br />
            Quoted text and linked documents belong to their publishers.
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
