import type { Metadata } from "next";
import Link from "next/link";
import { Atom, Building2, Factory, Globe2, Map as MapIcon, Search } from "lucide-react";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

const LINKS = [
  { href: "/projects", label: "Projects", icon: Factory },
  { href: "/designs", label: "Designs", icon: Atom },
  { href: "/companies", label: "Companies", icon: Building2 },
  { href: "/countries", label: "Countries", icon: Globe2 },
  { href: "/map", label: "Map", icon: MapIcon },
];

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <span className="rounded-full bg-[color-mix(in_srgb,var(--brand-teal)_14%,transparent)] p-4">
        <Search className="size-8 text-brand-teal" aria-hidden />
      </span>
      <p className="mt-6 text-sm font-semibold tracking-wider text-brand-teal uppercase">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">This page isn’t on the atlas</h1>
      <p className="mt-3 max-w-xl text-muted">
        The record may have been renamed or merged. Search from the home page, or jump to one of the directories below.
      </p>
      <ul className="mt-8 flex flex-wrap justify-center gap-2">
        {LINKS.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link href={href} className="btn btn-secondary">
              <Icon className="size-4 text-brand-teal" aria-hidden /> {label}
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/" className="btn btn-primary mt-6">Back to home</Link>
    </div>
  );
}
