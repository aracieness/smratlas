export const dynamic = "force-static";

import { getStats } from "@/lib/data";
import { ogCard, OG_SIZE } from "@/lib/og";

export const alt = "SMR Atlas — global small modular reactor intelligence";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  const s = getStats();
  return ogCard({
    kicker: "Global SMR intelligence",
    title: "Global Small Modular Reactor Atlas",
    subtitle: "Projects, designs, companies and policy — mapped and sourced.",
    stats: [
      ["Projects", String(s.projects)],
      ["Countries", String(s.countries)],
      ["Designs", String(s.designs)],
      ["Pipeline", `${s.activeMWe.toLocaleString("en-US")} MWe`],
    ],
  });
}
