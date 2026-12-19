export const dynamic = "force-static";

import { FAMILIES } from "@/data";
import { getCompany, getDesign, getProjectsByDesign, getDesigns } from "@/lib/data";
import { FAMILY_COLOR } from "@/components/ui/FamilyGlyph";
import { COOLANT_LABEL } from "@/lib/rows-core";
import { ogCard, OG_SIZE } from "@/lib/og";

export function generateStaticParams() {
  return getDesigns().map((x) => ({ slug: x.slug }));
}

export const alt = "SMR design profile on SMR Atlas";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = getDesign(slug);
  if (!d) return ogCard({ kicker: "Design", title: "SMR Atlas" });
  const fam = FAMILIES[d.family];
  return ogCard({
    kicker: fam.longName,
    kickerColor: FAMILY_COLOR[d.family],
    title: d.name,
    subtitle: d.vendorSlugs.map((s) => getCompany(s)?.name ?? s).join(", "),
    stats: [
      ["Output / unit", `${d.moduleMWe} MWe`],
      ["Coolant", COOLANT_LABEL[d.coolant] ?? d.coolant],
      ["Projects", String(getProjectsByDesign(slug).length)],
    ],
  });
}
