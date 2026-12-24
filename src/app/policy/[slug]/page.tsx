import type { Metadata } from "next";
import { clip, pageTitle } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCountryByCode, getPolicies, getPolicy } from "@/lib/data";
import { formatDated, humanize, instrumentLabel, POLICY_CATEGORY_COLOR, policyCategoryLabel, statusLabel } from "@/lib/labels";
import { Attribution, SourceList } from "@/components/ui/records";
import { Pill, RecordShell, Section } from "@/components/ui/RecordShell";
import { CiteShare } from "@/components/ui/CiteShare";

export function generateStaticParams() {
  return getPolicies().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/policy/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getPolicy(slug);
  if (!p) return {};
  return {
    title: pageTitle(p.name),
    description: clip(p.summary),
    alternates: { canonical: `/policy/${slug}` },
  };
}

export default async function PolicyRecordPage({ params }: PageProps<"/policy/[slug]">) {
  const { slug } = await params;
  const p = getPolicy(slug);
  if (!p) notFound();
  const color = POLICY_CATEGORY_COLOR[p.category] ?? "var(--brand-indigo)";
  const [cc, sub] = p.jurisdiction.split("-");
  const country = getCountryByCode(cc);
  const related = p.related.flatMap((r) => {
    const x = getPolicy(r.policySlug);
    return x ? [{ ...r, policy: x }] : [];
  });
  const referencedBy = getPolicies().filter((x) => x.related.some((r) => r.policySlug === p.slug));

  const facts: [string, React.ReactNode][] = [
    ["Jurisdiction", <>{country ? <Link href={`/countries/${country.slug}`} className="link">{country.name}</Link> : p.jurisdiction === "EU" ? "European Union" : cc}{sub ? ` · ${sub}` : ""} <span className="text-muted">({humanize(p.jurisdictionLevel)})</span></>],
    ["Issuing authority", p.issuingAuthority],
    ["Instrument", instrumentLabel(p.instrumentType)],
    ["Status", statusLabel(p.status)],
    ["Effective date", formatDated(p.effectiveDate)],
    ...(p.citation ? ([["Citation", <span key="c" className="font-mono text-xs">{p.citation}</span>]] as [string, React.ReactNode][]) : []),
  ];

  return (
    <RecordShell
      crumbs={[{ href: "/policy", label: "Policy & regulation" }, { href: `/policy/${p.slug}`, label: p.shortLabel || "Policy" }]}
      color={color}
      badges={
        <>
          <Pill color={color}>{policyCategoryLabel(p.category)}</Pill>
          <span className="rounded-full bg-surface px-2.5 py-1 text-xs ring-1 ring-border">{statusLabel(p.status)}</span>
        </>
      }
      title={p.name}
      subtitle={p.issuingAuthority}
      aside={<CiteShare title={p.name} path={`/policy/${p.slug}`} updated={p.provenance.lastVerified} />}
    >
      <Section id="sum-h" title="Summary">
        <p className="leading-relaxed text-foreground/90">{p.summary}</p>
      </Section>

      <Section id="fact-h" title="Instrument details">
        <dl className="card divide-y divide-border text-sm">
          {facts.map(([k, v]) => (
            <div key={k} className="grid gap-1 px-4 py-3 sm:grid-cols-[10rem_1fr]">
              <dt className="text-muted">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
          {p.legalScope && (
            <div className="grid gap-1 px-4 py-3 sm:grid-cols-[10rem_1fr]">
              <dt className="text-muted">Legal scope</dt>
              <dd>{p.legalScope}</dd>
            </div>
          )}
          {p.limits && (
            <div className="grid gap-1 px-4 py-3 sm:grid-cols-[10rem_1fr]">
              <dt className="text-muted">Does not establish</dt>
              <dd>{p.limits}</dd>
            </div>
          )}
        </dl>
      </Section>

      {p.lifecycle.length > 0 && (
        <Section id="life-h" title="Lifecycle">
          <ol className="relative ml-2 border-l-2 border-border">
            {p.lifecycle.map((l, i) => (
              <li key={i} className="relative pb-5 pl-6 last:pb-0">
                <span className="absolute top-1 -left-[9px] size-4 rounded-full ring-4 ring-background" style={{ backgroundColor: color }} aria-hidden />
                <p className="text-xs font-medium text-muted">{formatDated(l.date)}</p>
                <p className="font-medium">{humanize(l.event)}</p>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {(related.length > 0 || referencedBy.length > 0) && (
        <Section id="rel-h" title="Related instruments">
          <ul className="card divide-y divide-border">
            {related.map((r) => (
              <li key={r.policySlug}>
                <Link href={`/policy/${r.policySlug}`} className="flex flex-col gap-0.5 p-4 hover:bg-surface-2/60">
                  <span className="text-xs text-muted">{humanize(r.relation)}</span>
                  <span className="font-medium">{r.policy.name}</span>
                </Link>
              </li>
            ))}
            {referencedBy.map((x) => (
              <li key={x.slug}>
                <Link href={`/policy/${x.slug}`} className="flex flex-col gap-0.5 p-4 hover:bg-surface-2/60">
                  <span className="text-xs text-muted">Referenced by</span>
                  <span className="font-medium">{x.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section id="src-h" title="Sources & provenance">
        <div className="card space-y-4 p-5">
          <Attribution provenance={p.provenance} />
          <SourceList sources={p.provenance.sources} />
        </div>
      </Section>
    </RecordShell>
  );
}
