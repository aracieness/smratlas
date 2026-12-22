import type { ReactNode } from "react";

export function PageHeader({
  kicker,
  title,
  description,
  updated,
  actions,
}: {
  kicker?: string;
  title: ReactNode;
  description?: ReactNode;
  updated?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
      <div className="max-w-3xl">
        {kicker && <p className="mb-1.5 text-xs font-semibold tracking-wider text-brand-teal uppercase">{kicker}</p>}
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 text-muted">{description}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {updated && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-xs text-muted">
            <span className="size-1.5 rounded-full bg-brand-emerald" aria-hidden />
            Updated <time dateTime={updated} className="font-medium text-foreground">{updated}</time>
          </span>
        )}
        {actions}
      </div>
    </header>
  );
}
