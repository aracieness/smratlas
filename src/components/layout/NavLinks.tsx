"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const NAV_ITEMS = [
  { href: "/projects", label: "Projects" },
  { href: "/map", label: "Map" },
  { href: "/designs", label: "Designs" },
  { href: "/companies", label: "Companies" },
  { href: "/countries", label: "Countries" },
  { href: "/policy", label: "Policy" },
  { href: "/updates", label: "Updates" },
  { href: "/news", label: "News" },
  { href: "/contact", label: "Contact" },
] as const;

export function NavLinks() {
  const pathname = usePathname();
  return (
    <ul className="no-scrollbar flex items-center gap-1 overflow-x-auto">
      {NAV_ITEMS.map(({ href, label }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative block whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? "text-link after:absolute after:inset-x-3 after:-bottom-[13px] after:h-0.5 after:rounded-full after:bg-brand-teal"
                  : "text-muted hover:bg-surface-2 hover:text-foreground"
              }`}
            >
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
