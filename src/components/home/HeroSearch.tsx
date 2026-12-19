"use client";

import { useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Search } from "lucide-react";
import { searchIndex, type SearchItem, type SearchKind } from "@/lib/search-core";

const KIND_LABEL: Record<SearchKind, string> = {
  project: "Project",
  design: "Design",
  company: "Company",
  country: "Country",
};

const SUGGESTIONS = ["BWRX-300", "Natrium", "HTGR", "Canada", "X-energy"];

/** Combobox with instant results (ARIA 1.2 pattern, full keyboard support). */
export function HeroSearch({ index }: { index: SearchItem[] }) {
  const router = useRouter();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const results = useMemo(() => searchIndex(index, query), [index, query]);
  const showList = open && query.trim().length > 0;

  const go = (item?: SearchItem) => {
    if (item) router.push(item.href);
    else if (query.trim()) router.push(`/projects?q=${encodeURIComponent(query.trim())}`);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className="relative max-w-2xl">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          go(results[active]);
        }}
        className="flex items-center gap-2 rounded-xl border border-border bg-surface p-1.5 shadow-card transition-colors focus-within:border-ring"
      >
        <Search className="ml-2.5 size-5 shrink-0 text-muted" aria-hidden />
        <label htmlFor={`${listId}-input`} className="sr-only">
          Search projects, designs, companies and countries
        </label>
        <input
          ref={inputRef}
          id={`${listId}-input`}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && results[active] ? `${listId}-${active}` : undefined}
          autoComplete="off"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKeyDown}
          placeholder="Search projects, designs, companies, countries…"
          className="min-w-0 flex-1 bg-transparent px-1 py-2 text-base placeholder:text-muted focus:outline-none"
        />
        <button type="submit" className="btn btn-primary">
          Search
        </button>
      </form>

      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="card absolute inset-x-0 top-full z-40 mt-2 max-h-96 overflow-auto p-1.5"
        >
          {results.length === 0 ? (
            <li className="px-3 py-3 text-sm text-muted">
              No matches. Press Enter to search all projects for “{query}”.
            </li>
          ) : (
            results.map((r, i) => (
              <li
                key={r.href}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => {
                  e.preventDefault();
                  go(r);
                }}
                onMouseEnter={() => setActive(i)}
                className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 ${
                  i === active ? "bg-surface-2" : ""
                }`}
              >
                <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: r.color }} aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{r.title}</span>
                  <span className="block truncate text-xs text-muted">{r.subtitle}</span>
                </span>
                <span className="rounded-md border border-border px-1.5 py-0.5 text-[10px] font-medium tracking-wide text-muted uppercase">
                  {KIND_LABEL[r.kind]}
                </span>
                {i === active && <CornerDownLeft className="size-3.5 text-muted" aria-hidden />}
              </li>
            ))
          )}
        </ul>
      )}

      <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
        Try:
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              setQuery(s);
              setActive(0);
              setOpen(true);
              inputRef.current?.focus();
            }}
            className="rounded-full border border-border bg-surface px-2.5 py-1 font-medium text-foreground transition-colors hover:border-brand-teal hover:text-link"
          >
            {s}
          </button>
        ))}
      </p>
    </div>
  );
}
