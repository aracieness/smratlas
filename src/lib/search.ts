import { FAMILIES, STAGES } from "@/data";
import { norm, type SearchItem } from "@/lib/search-core";
import { getCompanies, getCountries, getCountryByCode, getDesign, getDesigns, getProjects } from "@/lib/data";

/** Compact, serialisable index passed to the client search box. */
export function buildSearchIndex(): SearchItem[] {
  const items: SearchItem[] = [];

  for (const p of getProjects()) {
    const d = p.designSlug ? getDesign(p.designSlug) : undefined;
    const c = getCountryByCode(p.countryCode);
    items.push({
      kind: "project",
      title: p.name,
      subtitle: `${STAGES[p.stage].label} · ${d?.name ?? ""} · ${c?.name ?? p.countryCode}`,
      href: `/projects/${p.slug}`,
      color: STAGES[p.stage].color,
      terms: norm([p.name, p.shortName, p.site, p.region, c?.name, d?.name, ...(d?.aliases ?? [])].join(" ")),
    });
  }
  for (const d of getDesigns()) {
    items.push({
      kind: "design",
      title: d.name,
      subtitle: `${FAMILIES[d.family].longName}${d.moduleMWe != null ? ` · ${d.moduleMWe} MWe` : ""}`,
      href: `/designs/${d.slug}`,
      color: "var(--brand-sky)",
      terms: norm([d.name, ...(d.aliases ?? []), d.family, FAMILIES[d.family].longName, d.coolant].join(" ")),
    });
  }
  for (const co of getCompanies()) {
    items.push({
      kind: "company",
      title: co.name,
      subtitle: co.roles.slice(0, 2).join(", "),
      href: `/companies/${co.slug}`,
      color: "var(--brand-indigo)",
      terms: norm([co.name, co.shortName, ...(co.tickers ?? [])].join(" ")),
    });
  }
  for (const c of getCountries()) {
    items.push({
      kind: "country",
      title: c.name,
      subtitle: c.regulator ? `Regulator: ${c.regulator.acronym}` : c.region,
      href: `/countries/${c.slug}`,
      color: "var(--brand-teal)",
      terms: norm([c.name, c.code, c.regulator?.acronym].join(" ")),
    });
  }
  return items;
}
