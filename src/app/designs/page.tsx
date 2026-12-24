import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { DATASET_LAST_UPDATED, FAMILIES, STAGES } from "@/data";
import { getCompany, getDesigns, getProjectsByDesign, getCountryByCode } from "@/lib/data";
import { FAMILY_COLOR } from "@/components/ui/FamilyGlyph";
import { PageHeader } from "@/components/ui/PageHeader";
import { VesselsToScale, type VesselDatum } from "@/components/designs/VesselsToScale";
import { DesignGrid, DesignGridStatic, type DesignCard } from "@/components/designs/DesignGrid";
import { getDesignCover, imageSrc } from "@/lib/images";

export const metadata: Metadata = {
  title: "SMR Designs: Full List with Output and Vendors",
  description:
    "Compare small modular reactor designs by family (iPWR, BWR, HTGR, SFR, LFR, FHR, heat-pipe): output, coolant, vendors, projects, and reactor vessels drawn to scale.",
  alternates: { canonical: "/designs" },
};

export default function DesignsPage() {
  const designs = getDesigns();

  const vessels: VesselDatum[] = designs
    .filter((d) => d.vessel)
    .map((d) => ({
      slug: d.slug,
      name: d.name.replace(/ \(.*\)$/, ""),
      familyLabel: FAMILIES[d.family].label,
      color: FAMILY_COLOR[d.family],
      heightM: d.vessel!.heightM,
      diameterM: d.vessel!.diameterM,
      netMWe: d.moduleMWe,
      approximate: d.vessel!.approximate,
    }));
  const cover = (slug: string) => {
    const i = getDesignCover(slug);
    return i ? { src: imageSrc(i), alt: i.alt } : undefined;
  };

  const cards: DesignCard[] = designs.map((d) => ({
    slug: d.slug,
    name: d.name,
    family: d.family,
    familyLabel: FAMILIES[d.family].label,
    familyLong: FAMILIES[d.family].longName,
    coolant: d.coolant,
    netMWe: d.moduleMWe,
    thermalMWt: d.moduleMWt,
    designClass: d.designClass,
    statusText: d.statusText,
    origin: d.originCountry ? getCountryByCode(d.originCountry)?.name : undefined,
    vendors: d.vendorSlugs.map((s) => getCompany(s)?.shortName ?? getCompany(s)?.name ?? s),
    projects: getProjectsByDesign(d.slug).map((p) => ({ slug: p.slug, name: p.shortName, color: STAGES[p.stage].color })),
    keyFeatures: d.keyFeatures,
    summary: d.summary,
    ...(cover(d.slug) ? { image: cover(d.slug)! } : {}),
  }));

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6">
      <PageHeader
        kicker="Technology"
        title="SMR designs and reactor types"
        description={`${designs.length} SMR and microreactor designs across ${new Set(designs.map((d) => d.family)).size} reactor families — from integral PWRs to heat-pipe microreactors. Search, filter by family, and open any design for specs, licensing and projects.`}
        updated={DATASET_LAST_UPDATED}
        actions={<Link href="/compare-smr-designs" className="btn btn-secondary">Compare leading designs</Link>}
      />

      <section aria-labelledby="vts-h">
        <h2 id="vts-h" className="sr-only">Reactor vessels to scale</h2>
        <VesselsToScale vessels={vessels} />
      </section>

      <section aria-labelledby="dg-h">
        <h2 id="dg-h" className="mb-4 text-xl font-semibold tracking-tight sm:text-2xl">All designs</h2>
        <Suspense fallback={<DesignGridStatic designs={cards} />}>
          <DesignGrid designs={cards} />
        </Suspense>
      </section>
    </div>
  );
}
