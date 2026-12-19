export const dynamic = "force-static";

import { FAMILIES, STAGES } from "@/data";
import { getCountryByCode, getDesign, getProject, getProjects } from "@/lib/data";
import { formatDate } from "@/lib/rows-core";
import { ogCard, OG_SIZE } from "@/lib/og";

export function generateStaticParams() {
  return getProjects().map((x) => ({ slug: x.slug }));
}

export const alt = "SMR project profile on SMR Atlas";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return ogCard({ kicker: "Project", title: "SMR Atlas" });
  const d = p.designSlug ? getDesign(p.designSlug) : undefined;
  const stage = STAGES[p.stage];
  return ogCard({
    kicker: stage.label,
    kickerColor: stage.color,
    title: p.name,
    subtitle: `${p.site === "Undisclosed site" ? "" : `${p.site}, `}${getCountryByCode(p.countryCode)?.name ?? p.countryCode}`,
    stats: [
      ["Design", d ? `${d.name} (${FAMILIES[d.family].label})` : "—"],
      ["Capacity", p.capacityMWe != null ? `${p.capacityMWe.toLocaleString("en-US")} MWe${p.capacityScope === "module" ? " /module" : ""}` : "—"],
      ["Units", p.units != null ? String(p.units) : "—"],
      ["Operation", formatDate(p.commercialOperation)],
    ],
  });
}
