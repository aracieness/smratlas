import Link from "next/link";
import { Mail, Search } from "lucide-react";
import { NavLinks } from "./NavLinks";
import { ThemeToggle } from "./ThemeToggle";
import { Logo } from "./Logo";
import { LINKEDIN_URL, LinkedInIcon } from "./LinkedIn";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-[var(--nav-bg)] backdrop-blur-md">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="SMR Atlas home">
          <Logo />
          <span className="text-[1.05rem] font-semibold tracking-tight">
            SMR <span className="text-link">Atlas</span>
          </span>
        </Link>
        <div className="hidden min-w-0 flex-1 xl:block">
          <NavLinks />
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/projects"
            className="hidden items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-muted transition-colors hover:border-brand-teal md:flex"
          >
            <Search className="size-4" aria-hidden />
            Search<span className="xl:sr-only"> projects…</span>
          </Link>
          <a
            href="mailto:info@smratlas.com"
            className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground/85 transition-colors hover:border-brand-teal hover:text-link"
            title="Email info@smratlas.com"
            aria-label="Email info@smratlas.com"
          >
            <Mail className="size-4 text-brand-teal" aria-hidden />
            <span className="hidden sm:inline xl:hidden">info@smratlas.com</span>
          </a>
          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-surface text-[#0a66c2] transition-colors hover:border-[#0a66c2]"
            title="SMR Atlas on LinkedIn"
            aria-label="SMR Atlas on LinkedIn"
          >
            <LinkedInIcon className="size-4" />
          </a>
          <ThemeToggle />
        </div>
      </nav>
      <div className="border-t border-border px-2 py-1 xl:hidden">
        <NavLinks />
      </div>
    </header>
  );
}
