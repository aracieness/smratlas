export const dynamic = "force-static";

import type { MetadataRoute } from "next";
import { DATASET_LAST_UPDATED } from "@/data";
import { COMPARISONS } from "@/data/comparisons";
import { getCompanies, getCountries, getDesigns, getPolicies, getProgrammes, getProjects } from "@/lib/data";

const BASE = "https://smratlas.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const updated = new Date(DATASET_LAST_UPDATED);
  const page = (path: string, priority: number, changeFrequency: "daily" | "weekly" | "monthly" = "weekly", lastModified = updated) => ({
    url: `${BASE}${path}`,
    lastModified,
    changeFrequency,
    priority,
  });
  return [
    page("", 1, "daily"),
    page("/projects", 0.9, "daily"),
    page("/map", 0.8),
    page("/designs", 0.8),
    page("/smr-status", 0.9),
    page("/what-is-an-smr", 0.9),
    page("/smrs-in-2026", 0.9, "monthly", new Date("2026-12-31")),
    page("/compare-smr-designs", 0.8),
    ...COMPARISONS.map((c) => page(`/compare-smr-designs/${c.slug}`, 0.8)),
    page("/companies", 0.7),
    page("/countries", 0.7),
    page("/policy", 0.6, "monthly"),
    page("/updates", 0.8, "daily"),
    page("/news", 0.8, "daily"),
    page("/licensing", 0.7),
    page("/agreements", 0.7),
    page("/history", 0.6),
    page("/reactor-types", 0.6, "monthly"),
    page("/sources", 0.5),
    page("/contact", 0.4, "monthly"),
    page("/privacy", 0.2, "monthly"),
    ...getProjects().map((p) => page(`/projects/${p.slug}`, 0.8, "weekly", new Date(p.provenance.lastVerified))),
    ...getDesigns().map((d) => page(`/designs/${d.slug}`, 0.7, "monthly", new Date(d.provenance.lastVerified))),
    ...getCompanies().map((c) => page(`/companies/${c.slug}`, 0.5, "monthly", new Date(c.provenance.lastVerified))),
    ...getCountries().map((c) => page(`/countries/${c.slug}`, 0.6, "monthly", new Date(c.provenance.lastVerified))),
    ...getPolicies().map((p) => page(`/policy/${p.slug}`, 0.5, "monthly", new Date(p.provenance.lastVerified))),
    ...getProgrammes().map((g) => page(`/agreements/${g.slug}`, 0.5, "monthly", new Date(g.provenance.lastVerified))),
  ];
}
