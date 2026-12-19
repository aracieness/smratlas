import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { KPI_GROUPS } from "@/data";
import { WorldMap } from "./WorldMap";

export function MapPreview() {
  return (
    <figure className="card overflow-hidden">
      <WorldMap />
      <figcaption className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3.5">
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted" aria-label="Legend">
          {KPI_GROUPS.map((g) => (
            <li key={g.id} className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full" style={{ backgroundColor: g.color }} aria-hidden />
              {g.label}
            </li>
          ))}
          <li className="text-muted/80">· Marker size ∝ capacity</li>
        </ul>
        <Link href="/map" className="link inline-flex items-center gap-1 text-sm font-medium">
          Open interactive map <ArrowRight className="size-4" aria-hidden />
        </Link>
      </figcaption>
    </figure>
  );
}
