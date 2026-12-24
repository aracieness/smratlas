import type { Metadata } from "next";
import { clip, pageTitle } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCompany, getCountryByCode, getDesign, getProgramme, getProgrammes, getProject } from "@/lib/data";
import { formatDated, PROGRAMME_TYPE_COLOR, programmeTypeLabel, roleLabel, statusLabel } from "@/lib/labels";
import { Attribution, SourceList } from "@/components/ui/records";
import { Pill, RecordShell, Section } from "@/components/ui/RecordShell";
import { CiteShare } from "@/components/ui/CiteShare";
import { OrgAvatar } from "@/components/ui/shared";
import { StageBadge } from "@/components/ui/StageBadge";

export function generateStaticParams() {
  return getProgrammes().map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/agreements/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const g = getProgramme(slug);
  if (!g) return {};
  return {
    title: pageTitle(g.name),
    description: clip(g.summary),
    alternates: { canonical: `/agreements/${slug}` },
  };
}

export default async function AgreementPage({ params }: PageProps<"/agreements/[slug]">) {
  const { slug } = await params;
  const g = getProgramme(slug);
  if (!g) notFound();
  const color = PROGRAMME_TYPE_COLOR[g.programmeType] ?? "var(--brand-teal)";
  const countries = g.countryCodes.map((c) => getCountryByCode(c) ?? { code: c, name: c, slug: "" });
  const projects = g.projectSlugs.flatMap((s) => getProject(s) ?? []);
  const designs = g.designSlugs.flatMap((s) => getDesign(s) ?? []);

  return (
    <RecordShell
      crumbs={[{ href: "/agreements", label: "Agreements & programmes" }, { href: `/agreements/${g.slug}`, label: programmeTypeLabel(g.programmeType) }]}
      color={color}
      badges={
        <>
          <Pill color={color}>{programmeTypeLabel(g.programmeType)}</Pill>
          <span className="rounded-full bg-surface px-2.5 py-1 text-xs ring-1 ring-border">{statusLabel(g.status)}</span>
        </>
      }
      title={g.name}
      subtitle={
        <>
          Announced {formatDated(g.announced)}
          {countries.length > 0 && " · "}
          {countries.map((c, i) => (
            <span key={c.code}>
              {i > 0 && ", "}
              {c.slug ? <Link href={`/countries/${c.slug}`} className="link">{c.name}</Link> : c.name}
            </span>
          ))}
        </>
      }
      aside={
        <>
          <div className="card p-5">
            <h2 className="text-sm font-semibold">Participants</h2>
            {g.participants.length === 0 && <p className="mt-2 text-sm text-muted">Not recorded</p>}
            <ul className="mt-3 space-y-2">
              {g.participants.map((x) => {
                const c = getCompany(x.companySlug);
                return (
                  <li key={`${x.companySlug}-${x.role}`}>
                    {c ? (
                      <Link href={`/companies/${c.slug}`} className="flex items-center gap-3 rounded-lg p-1 hover:bg-surface-2/60">
                        <OrgAvatar company={c} />
                        <span className="min-w-0 flex-1 text-sm font-medium">{c.name}</span>
                        <span className="shrink-0 rounded-full bg-surface-2 px-2 py-0.5 text-[11px] text-muted">{roleLabel(x.role)}</span>
                      </Link>
                    ) : (
                      <span className="text-sm">{x.companySlug}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
          <CiteShare title={g.name} path={`/agreements/${g.slug}`} updated={g.provenance.lastVerified} />
        </>
      }
    >
      <Section id="sum-h" title="Summary">
        <p className="leading-relaxed text-foreground/90">{g.summary}</p>
        {(g.scale || g.statusNote) && (
          <dl className="card mt-4 divide-y divide-border text-sm">
            {g.scale && (
              <div className="grid gap-1 px-4 py-3 sm:grid-cols-[9rem_1fr]">
                <dt className="text-muted">Scale</dt>
                <dd>{g.scale}</dd>
              </div>
            )}
            {g.statusNote && (
              <div className="grid gap-1 px-4 py-3 sm:grid-cols-[9rem_1fr]">
                <dt className="text-muted">Status note</dt>
                <dd>{g.statusNote}</dd>
              </div>
            )}
          </dl>
        )}
      </Section>

      {(designs.length > 0 || g.designNames?.length) && (
        <Section id="des-h" title="Designs named">
          <ul className="flex flex-wrap gap-2">
            {designs.map((d) => (
              <li key={d.slug}><Link href={`/designs/${d.slug}`} className="rounded-full bg-surface-2 px-3 py-1 text-sm font-medium hover:text-link">{d.name}</Link></li>
            ))}
            {g.designNames?.map((n) => (
              <li key={n} className="rounded-full border border-dashed border-border px-3 py-1 text-sm text-muted" title="No design record">{n}</li>
            ))}
          </ul>
        </Section>
      )}

      {projects.length > 0 && (
        <Section id="prj-h" title="Linked projects">
          <ul className="card divide-y divide-border">
            {projects.map((p) => (
              <li key={p.slug}>
                <Link href={`/projects/${p.slug}`} className="flex items-center justify-between gap-3 p-4 hover:bg-surface-2/60">
                  <span className="font-medium">{p.name}</span>
                  <StageBadge stage={p.stage} />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section id="src-h" title="Sources & provenance">
        <div className="card space-y-4 p-5">
          <Attribution provenance={g.provenance} />
          <SourceList sources={g.provenance.sources} />
        </div>
      </Section>
    </RecordShell>
  );
}
