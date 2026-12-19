import Link from "next/link";
import { FileCheck2, Gavel, Handshake, ScrollText } from "lucide-react";
import { getCompany, getDesign, getProject } from "@/lib/data";
import {
  actionTypeLabel,
  CONFIDENCE_LABEL,
  formatDated,
  instrumentLabel,
  permissionStageLabel,
  POLICY_CATEGORY_COLOR,
  policyCategoryLabel,
  PROGRAMME_TYPE_COLOR,
  programmeTypeLabel,
  regStatus,
  sourceClassLabel,
  statusLabel,
} from "@/lib/labels";
import { formatDate } from "@/lib/rows-core";
import type { Policy, Programme, Provenance, RegulatoryAction, SourceRef } from "@/types/smr";

/** Origin + confidence line with CC BY attribution for imported records. */
export function Attribution({ provenance, compact = false }: { provenance: Provenance; compact?: boolean }) {
  const fromSmrmap = provenance.origin === "smrmap" || provenance.origin === "atlas+smrmap";
  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted ${compact ? "" : "rounded-lg bg-surface-2 px-3 py-2"}`}>
      <span className="inline-flex items-center gap-1.5">
        <FileCheck2 className="size-3.5 text-brand-emerald" aria-hidden /> Reviewed <time dateTime={provenance.lastVerified} className="font-medium text-foreground">{provenance.lastVerified}</time>
      </span>
      {provenance.confidence && <span>{CONFIDENCE_LABEL[provenance.confidence]}</span>}
      {fromSmrmap && (
        <span>
          Data:{" "}
          {provenance.smrmapUrl ? (
            <a href={provenance.smrmapUrl} target="_blank" rel="noopener" className="link">SMRMap</a>
          ) : (
            "SMRMap"
          )}{" "}
          (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="license noopener" className="link">CC BY 4.0</a>)
          {provenance.origin === "atlas+smrmap" && " + SMR Atlas curation"}
        </span>
      )}
    </div>
  );
}

/** Full sourced record text (SMRMap summary), collapsed by default when long. */
export function RecordDetails({ text, provenance }: { text?: string; provenance: Provenance }) {
  if (!text) return null;
  const long = text.length > 600;
  return (
    <section aria-labelledby="rd-h">
      <h2 id="rd-h" className="text-lg font-semibold">Record details</h2>
      <div className="card mt-4 p-5">
        {long ? (
          <details className="group">
            <summary className="cursor-pointer list-none text-sm leading-relaxed text-foreground/90">
              <span className="line-clamp-4 group-open:line-clamp-none">{text}</span>
              <span className="link mt-2 inline-block text-xs font-semibold group-open:hidden">Read the full record</span>
            </summary>
          </details>
        ) : (
          <p className="text-sm leading-relaxed text-foreground/90">{text}</p>
        )}
        <div className="mt-4">
          <Attribution provenance={provenance} />
        </div>
      </div>
    </section>
  );
}

/** Numbered source list with class and access date. */
export function SourceList({ sources, limit = 12 }: { sources: SourceRef[]; limit?: number }) {
  if (!sources.length) return <p className="text-sm text-muted">No sources listed.</p>;
  const item = (s: SourceRef) => (
    <li key={`${s.url}-${s.title}`}>
      <a href={s.url} target="_blank" rel="noopener" className="link">{s.title}</a>
      <span className="text-muted">
        {" "}— {s.publisher}
        {s.date ? `, ${formatDate(s.date)}` : ""}
        {s.sourceClass ? ` · ${sourceClassLabel(s.sourceClass)}` : ""}
        {s.accessed ? ` · accessed ${s.accessed}` : ""}
      </span>
    </li>
  );
  return (
    <>
      <ol className="list-decimal space-y-2 pl-5 text-sm">{sources.slice(0, limit).map(item)}</ol>
      {sources.length > limit && (
        <details className="mt-2">
          <summary className="link cursor-pointer text-sm font-medium">Show {sources.length - limit} more sources</summary>
          <ol start={limit + 1} className="mt-2 list-decimal space-y-2 pl-5 text-sm">{sources.slice(limit).map(item)}</ol>
        </details>
      )}
    </>
  );
}

/** Licensing / permission actions with status pills and dates. */
export function RegulatoryList({ actions, show = "project", limit = 8 }: { actions: RegulatoryAction[]; show?: "project" | "design" | "none"; limit?: number }) {
  if (!actions.length) return <p className="card p-6 text-sm text-muted">No licensing actions recorded.</p>;
  return <Capped items={actions} limit={limit} noun="licensing actions" render={(list) => <RegulatoryItems actions={list} show={show} />} />;
}

function RegulatoryItems({ actions, show }: { actions: RegulatoryAction[]; show: "project" | "design" | "none" }) {
  return (
    <ul className="card divide-y divide-border">
      {actions.map((r) => {
        const st = regStatus(r.status);
        const target = show === "project" && r.projectSlug ? getProject(r.projectSlug) : show === "design" && r.designSlug ? getDesign(r.designSlug) : undefined;
        return (
          <li key={r.slug} className="flex gap-3 p-4">
            <Gavel className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ backgroundColor: `color-mix(in srgb, ${st.color} 16%, transparent)` }}>
                  {st.label}
                </span>
                <span className="text-xs text-muted">
                  {r.regulator} · {actionTypeLabel(r.actionType)} · {permissionStageLabel(r.permissionStage)}
                </span>
              </div>
              <p className="mt-1 font-medium">{r.name}</p>
              <p className="mt-0.5 text-xs text-muted">
                {r.submitted && <>Submitted {formatDated(r.submitted)}</>}
                {r.submitted && r.decision && " · "}
                {r.decision && <>Decision {formatDated(r.decision)}</>}
                {r.permitNumbers?.length ? ` · ${r.permitNumbers.join(", ")}` : ""}
                {r.docket?.length ? ` · Docket ${r.docket.join(", ")}` : ""}
              </p>
              {target && (
                <Link href={show === "project" ? `/projects/${target.slug}` : `/designs/${target.slug}`} className="link mt-1 inline-block text-xs">
                  {target.name}
                </Link>
              )}
              <details className="mt-1">
                <summary className="cursor-pointer text-xs text-muted hover:text-foreground">Details & sources</summary>
                <p className="mt-2 text-sm text-foreground/85">{r.summary}</p>
                {r.statusNote && <p className="mt-1 text-xs text-muted">{r.statusNote}</p>}
                <div className="mt-2">
                  <SourceList sources={r.provenance.sources} limit={4} />
                </div>
              </details>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Agreements / programmes list. */
export function ProgrammeList({ programmes, empty = "No agreements or programmes recorded.", limit = 8 }: { programmes: Programme[]; empty?: string; limit?: number }) {
  if (!programmes.length) return <p className="card p-6 text-sm text-muted">{empty}</p>;
  return <Capped items={programmes} limit={limit} noun="agreements" render={(list) => <ProgrammeItems programmes={list} />} />;
}

function ProgrammeItems({ programmes }: { programmes: Programme[] }) {
  return (
    <ul className="card divide-y divide-border">
      {programmes.map((g) => {
        const color = PROGRAMME_TYPE_COLOR[g.programmeType] ?? "var(--brand-teal)";
        return (
          <li key={g.slug}>
            <Link href={`/agreements/${g.slug}`} className="flex gap-3 p-4 hover:bg-surface-2/60">
              <Handshake className="mt-0.5 size-4 shrink-0" style={{ color }} aria-hidden />
              <div className="min-w-0">
                <p className="text-xs text-muted">
                  {programmeTypeLabel(g.programmeType)} · {formatDated(g.announced)} · {statusLabel(g.status)}
                </p>
                <p className="font-medium">{g.name}</p>
                <p className="mt-0.5 line-clamp-2 text-sm text-muted">{g.summary}</p>
                {g.participants.length > 0 && (
                  <p className="mt-1 text-xs text-muted">
                    {g.participants
                      .slice(0, 4)
                      .map((x) => getCompany(x.companySlug)?.name ?? x.companySlug)
                      .join(", ")}
                    {g.participants.length > 4 ? ` +${g.participants.length - 4}` : ""}
                  </p>
                )}
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}


/** Shows the first `limit` items, the rest behind a native disclosure (no client JS). */
function Capped<T>({ items, limit, noun, render }: { items: T[]; limit: number; noun: string; render: (list: T[]) => React.ReactNode }) {
  if (items.length <= limit) return <>{render(items)}</>;
  return (
    <>
      {render(items.slice(0, limit))}
      <details className="group mt-3">
        <summary className="link cursor-pointer list-none text-sm font-medium group-open:mb-3">
          <span className="group-open:hidden">Show all {items.length} {noun}</span>
          <span className="hidden group-open:inline">Show fewer</span>
        </summary>
        {render(items.slice(limit))}
      </details>
    </>
  );
}

/** Compact policy list (country pages). */
export function PolicyList({ policies, limit = 8 }: { policies: Policy[]; limit?: number }) {
  if (!policies.length) return <p className="card p-6 text-sm text-muted">No policy instruments recorded.</p>;
  return (
    <Capped
      items={policies}
      limit={limit}
      noun="policies"
      render={(list) => (
        <ul className="card divide-y divide-border">
          {list.map((p) => {
            const color = POLICY_CATEGORY_COLOR[p.category] ?? "var(--brand-indigo)";
            const d = p.effectiveDate ?? p.lifecycle.at(-1)?.date;
            return (
              <li key={p.slug}>
                <Link href={`/policy/${p.slug}`} className="flex gap-3 p-4 hover:bg-surface-2/60">
                  <ScrollText className="mt-0.5 size-4 shrink-0" style={{ color }} aria-hidden />
                  <div className="min-w-0">
                    <p className="text-xs text-muted">
                      {policyCategoryLabel(p.category)} · {instrumentLabel(p.instrumentType)} · {formatDated(d)}
                      {p.jurisdiction.includes("-") ? ` · ${p.jurisdiction}` : ""}
                    </p>
                    <p className="font-medium">{p.name}</p>
                    <p className="mt-0.5 line-clamp-2 text-sm text-muted">{p.summary}</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    />
  );
}
