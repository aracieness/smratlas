import Link from "next/link";
import { FAMILIES } from "@/data";
import { REACTOR_FAMILIES } from "@/types/smr";
import { getDesigns, getProjectsByDesign } from "@/lib/data";
import { FamilyGlyph, FAMILY_COLOR } from "@/components/ui/FamilyGlyph";

/** One card per reactor family that has at least one tracked design. */
export function FamilyExplorer() {
  const designs = getDesigns();
  const cards = REACTOR_FAMILIES.map((id) => {
    const ds = designs.filter((d) => d.family === id);
    const mwe = ds.map((d) => d.moduleMWe).filter((v): v is number => v != null);
    return {
      meta: FAMILIES[id],
      designs: ds,
      projects: ds.reduce((n, d) => n + getProjectsByDesign(d.slug).length, 0),
      range: mwe.length ? [Math.min(...mwe), Math.max(...mwe)] : null,
    };
  }).filter((c) => c.designs.length > 0);

  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {cards.map(({ meta, designs: ds, projects, range }) => (
        <li key={meta.id}>
          <Link
            href={`/designs?family=${meta.id}`}
            className="group card flex h-full flex-col p-4 transition-all hover:-translate-y-0.5"
            style={{ "--fam": FAMILY_COLOR[meta.id] } as React.CSSProperties}
          >
            <div className="flex items-start justify-between">
              <FamilyGlyph family={meta.id} size={40} />
              <span className="rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold text-foreground" style={{ backgroundColor: `color-mix(in srgb, ${FAMILY_COLOR[meta.id]} 16%, transparent)` }}>
                {meta.label}
              </span>
            </div>
            <h3 className="mt-3 text-sm leading-snug font-semibold group-hover:text-link">{meta.longName}</h3>
            <p className="mt-1 line-clamp-2 text-xs text-muted">{ds.map((d) => d.name).join(", ")}</p>
            <dl className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-3 text-xs">
              <div>
                <dt className="text-muted">Designs</dt>
                <dd className="font-semibold tabular-nums">{ds.length}</dd>
              </div>
              <div>
                <dt className="text-muted">Projects</dt>
                <dd className="font-semibold tabular-nums">{projects}</dd>
              </div>
              {range && (
                <div>
                  <dt className="text-muted">MWe/unit</dt>
                  <dd className="font-semibold tabular-nums">{range[0] === range[1] ? range[0] : `${range[0]}–${range[1]}`}</dd>
                </div>
              )}
            </dl>
            <span className="mt-3 block h-0.5 origin-left scale-x-0 rounded-full bg-[var(--fam)] transition-transform group-hover:scale-x-100" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}
