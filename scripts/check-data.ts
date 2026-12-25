/**
 * Referential-integrity check for src/data. Run: npm run check:data
 * Fails (exit 1) on broken slug references, duplicate slugs, bad dates or
 * out-of-range coordinates, so bad data never reaches a build.
 */
import { companies, countries, designs, developments, policies, programmes, projects, regulatoryActions, SOURCE_RECORDS, updates } from "../src/data";

import { existsSync } from "node:fs";
import imageManifest from "../src/data/design-images.json";
import newsArchive from "../src/data/news/wnn-archive.json";
import type { DesignImage, GuideImage } from "../src/lib/images";
import guideManifest from "../src/data/guide-images.json";
import type { NewsItem } from "../src/types/smr";

const errors: string[] = [];
const warnings: string[] = [];
const err = (m: string) => errors.push(m);
const warn = (m: string) => warnings.push(m);

const slugs = (label: string, items: { slug: string }[]) => {
  const set = new Set<string>();
  for (const { slug } of items) {
    if (set.has(slug)) err(`duplicate ${label} slug: ${slug}`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) err(`${label} slug not kebab-case: ${slug}`);
    set.add(slug);
  }
  return set;
};

const projectSlugs = slugs("project", projects);
const designSlugs = slugs("design", designs);
const companySlugs = slugs("company", companies);
slugs("country", countries);
slugs("update", updates);
const countryCodes = new Set(countries.map((c) => c.code));

// ISO at day/month/year precision, plus quarter ("2026-Q3") and decade ("2030s") precision from SMRMap.
const isoDate = /^(\d{4}(-\d{2}(-\d{2})?)?|\d{4}-Q[1-4]|\d{3}0s)$/;
const checkDate = (where: string, d?: string) => d && !isoDate.test(d) && err(`${where}: bad date "${d}"`);

for (const p of projects) {
  const at = `project ${p.slug}`;
  if (p.designSlug && !designSlugs.has(p.designSlug)) err(`${at}: unknown design ${p.designSlug}`);
  if (!countryCodes.has(p.countryCode)) err(`${at}: unknown country ${p.countryCode}`);
  for (const c of p.companies) if (!companySlugs.has(c.companySlug)) err(`${at}: unknown company ${c.companySlug}`);
  if (p.location && (Math.abs(p.location.lat) > 90 || Math.abs(p.location.lng) > 180)) err(`${at}: coordinates out of range`);
  if (p.units != null && p.units < 1) err(`${at}: units must be >= 1`);
  if (p.capacityMWe != null && p.capacityMWe <= 0) err(`${at}: capacity must be > 0`);
  if (!p.provenance.sources.length) warn(`${at}: no sources`);
  checkDate(at, p.constructionStart);
  checkDate(at, p.commercialOperation);
  p.timeline.forEach((m) => checkDate(`${at} timeline`, m.date));
}

for (const d of designs) {
  const at = `design ${d.slug}`;
  for (const v of d.vendorSlugs) if (!companySlugs.has(v)) err(`${at}: unknown vendor ${v}`);
  if (d.originCountry && !countryCodes.has(d.originCountry)) err(`${at}: unknown origin country ${d.originCountry}`);
  if (d.moduleMWe != null && d.moduleMWt != null && d.moduleMWe > d.moduleMWt) err(`${at}: MWe exceeds MWt`);
}

for (const c of companies) if (c.countryCode && !countryCodes.has(c.countryCode)) err(`company ${c.slug}: unknown country ${c.countryCode}`);

for (const u of updates) {
  const at = `update ${u.slug}`;
  checkDate(at, u.date);
  u.projectSlugs.forEach((s) => projectSlugs.has(s) || err(`${at}: unknown project ${s}`));
  u.companySlugs.forEach((s) => companySlugs.has(s) || err(`${at}: unknown company ${s}`));
  u.designSlugs.forEach((s) => designSlugs.has(s) || err(`${at}: unknown design ${s}`));
  u.countryCodes.forEach((s) => countryCodes.has(s) || err(`${at}: unknown country ${s}`));
}

slugs("development", developments);
slugs("regulatory action", regulatoryActions);
slugs("policy", policies);
slugs("programme", programmes);
for (const d of developments) {
  if (!projectSlugs.has(d.projectSlug)) err(`development ${d.slug}: unknown project ${d.projectSlug}`);
  checkDate(`development ${d.slug}`, d.date.date);
}
for (const r of regulatoryActions) {
  const at = `regulatory action ${r.slug}`;
  if (r.projectSlug && !projectSlugs.has(r.projectSlug)) err(`${at}: unknown project ${r.projectSlug}`);
  if (r.designSlug && !designSlugs.has(r.designSlug)) err(`${at}: unknown design ${r.designSlug}`);
  checkDate(at, r.decision?.date);
  checkDate(at, r.submitted?.date);
}
for (const g of programmes) {
  const at = `programme ${g.slug}`;
  g.projectSlugs.forEach((s) => projectSlugs.has(s) || err(`${at}: unknown project ${s}`));
  g.designSlugs.forEach((s) => designSlugs.has(s) || err(`${at}: unknown design ${s}`));
  g.participants.forEach((x) => companySlugs.has(x.companySlug) || err(`${at}: unknown company ${x.companySlug}`));
  checkDate(at, g.announced?.date);
}
for (const p of policies) {
  checkDate(`policy ${p.slug}`, p.effectiveDate?.date);
  if (!p.provenance.sources.length) warn(`policy ${p.slug}: no sources`);
}
for (const [id, s] of Object.entries(SOURCE_RECORDS)) if (!/^https?:\/\//.test(s.url)) err(`source ${id}: bad url`);

// Licensed design images: file present, design known, licence + source recorded.
const FREE = /^(public domain|cc0|cc by(-sa)? \d)/i;
for (const i of (imageManifest as { images: DesignImage[] }).images) {
  const at = `image ${i.design}/${i.file}`;
  if (!designSlugs.has(i.design)) err(`${at}: unknown design`);
  if (!existsSync(`public/images/designs/${i.design}/${i.file}`)) err(`${at}: file missing`);
  if (!FREE.test(i.license)) err(`${at}: licence "${i.license}" is not an accepted free licence`);
  if (!/^https:\/\//.test(i.sourceUrl) || !i.author) err(`${at}: missing source or author`);
}
for (const i of (guideManifest as { images: GuideImage[] }).images) {
  const at = `guide image ${i.file}`;
  if (!existsSync(`public/images/guide/${i.file}`)) err(`${at}: file missing`);
  if (!FREE.test(i.license)) err(`${at}: licence "${i.license}" is not an accepted free licence`);
  if (!/^https:\/\//.test(i.sourceUrl) || !i.author) err(`${at}: missing source or author`);
}
// News archive: unique ids/urls, no publisher full text stored.
const urls = new Set<string>();
for (const n of newsArchive.items as NewsItem[]) {
  if (urls.has(n.url)) err(`news ${n.id}: duplicate url`);
  urls.add(n.url);
  if ("fullText" in n || "description" in n) err(`news ${n.id}: publisher text must not be stored`);
}

if (warnings.length) console.warn(`! ${warnings.length} warning(s):\n  - ${warnings.slice(0, 10).join("\n  - ")}${warnings.length > 10 ? "\n  - …" : ""}`);
if (errors.length) {
  console.error(`✗ ${errors.length} data error(s):\n  - ${errors.join("\n  - ")}`);
  process.exit(1);
}
console.log(
  `✓ data OK — ${(imageManifest as { images: unknown[] }).images.length} licensed images, ${newsArchive.items.length} archived news items`,
);
console.log(
  `✓ data OK — ${projects.length} projects, ${designs.length} designs, ${companies.length} companies, ` +
    `${countries.length} countries, ${updates.length} updates, ${developments.length} developments, ` +
    `${regulatoryActions.length} licensing actions, ${policies.length} policies, ${programmes.length} programmes, ` +
    `${Object.keys(SOURCE_RECORDS).length} sources`,
);
