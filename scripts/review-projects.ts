/**
 * Weekly project review list.   Run: npm run review:projects
 *
 * Read-only: it never changes site data. It prints a Markdown list (in Turkish, for the
 * site owner) of records that may need a manual check:
 *   1. projects that recent archived news may be about, unless the article is already cited;
 *   2. targets whose date has passed;
 *   3. active projects not checked for a long time.
 * The project-review workflow posts it as a GitHub issue. Prints nothing when there is nothing to do.
 *
 * Flags: --days=8 (news window)  --today=YYYY-MM-DD (for testing)
 */
import { readFileSync } from "node:fs";
import { developments, programmes, projects, updates } from "../src/data";
import { canonicalUrl } from "../src/lib/news-core";
import type { NewsItem, Project } from "../src/types/smr";

const flag = (name: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=")[1];
const today = flag("today") ?? new Date().toISOString().slice(0, 10);
const days = Number(flag("days") ?? 8);
if (!/^\d{4}-\d{2}-\d{2}$/.test(today) || !(days > 0)) throw new Error("Use --today=YYYY-MM-DD and --days=<positive number>");
const daysBefore = (n: number) => new Date(Date.parse(today) - n * 86_400_000).toISOString().slice(0, 10);

const SITE = "https://smratlas.com/projects/";
const STALE_DAYS = 90;
const MAX_PER_ARTICLE = 3;
const LIST_LIMIT = 15;

/* ---------- 1. news → projects ---------- */

/** Headline words that usually mean a record changes, as opposed to background news. */
const EVENT = /critical|permit|licen[cs]|appl(?:y|ies|ication|ied)|approv|construction|concrete|fuel load|grid|operation|start|delay|postpone|revis|cancel|terminat|suspend|withdraw|select|\bsite\b|sign|announce|agree|restart|decision|deploy|move|build|propos|tender|invite/i;

/** Place and name words that identify one project; words shared by several projects are dropped. */
const GENERIC = new Set("nuclear power plant plants station generating reactor reactors small modular microreactor project proposal demonstration site unit units facility national laboratory energy test county north south east west united states kingdom advanced research centre center atomic industrial park company corporation first former near municipality region complex island islands river lake valley point bed plan programme program deployment".split(" "));
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/ł/g, "l").replace(/Ł/g, "L").toLowerCase();
/** Capitalised words only: WNN headlines are in sentence case, so these are names, not "with" or "generation". */
const wordsOf = (s: string) => new Set((s.match(/\p{Lu}[\p{L}]{3,}/gu) ?? []).map(fold));
const uses = new Map<string, number>();
const projectWords = new Map(
  projects.map((p) => {
    const w = [...wordsOf(`${p.name} ${p.site ?? ""}`)].filter((x) => !GENERIC.has(x));
    w.forEach((x) => uses.set(x, (uses.get(x) ?? 0) + 1));
    return [p.slug, w] as const;
  }),
);

function score(n: NewsItem, p: Project, title: Set<string>) {
  const named = n.tags.projects.includes(p.slug) || projectWords.get(p.slug)!.some((w) => uses.get(w)! <= 2 && title.has(w));
  const design = p.designSlug != null && n.tags.designs.includes(p.designSlug);
  const country = n.tags.countries.includes(p.countryCode);
  const partners = new Set(p.companies.map((c) => c.companySlug).filter((c) => n.tags.companies.includes(c))).size;
  // A shared design or company alone is not enough: BWRX-300 news is not about every BWRX-300 project.
  if (!named && !(country && (design || partners > 0))) return 0;
  // Unnamed, and the country has several projects with this design: which one cannot be told from tags.
  if (!named && design && projects.filter((x) => x.designSlug === p.designSlug && x.countryCode === p.countryCode).length > 1) return 0;
  return (named ? 4 : 0) + (design ? 2 : 0) + (country ? 1 : 0) + Math.min(partners, 2);
}

const cited = new Set([...projects.flatMap((p) => p.provenance.sources), ...developments.flatMap((d) => d.provenance.sources), ...programmes.flatMap((g) => g.provenance.sources), ...updates.map((u) => u.source)].map((s) => canonicalUrl(s.url)));
const archive = (JSON.parse(readFileSync("src/data/news/wnn-archive.json", "utf8")) as { items: NewsItem[] }).items;
const recent = archive.filter((n) => n.publishedAt.slice(0, 10) >= daysBefore(days) && n.publishedAt.slice(0, 10) <= today && !cited.has(canonicalUrl(n.url)));

const matches = recent.map((n) => {
  const title = wordsOf(n.title);
  const ranked = projects.map((p) => ({ p, s: score(n, p, title) })).filter((x) => x.s >= 3).sort((a, b) => b.s - a.s);
  const best = ranked.filter((x) => x.s === ranked[0].s);
  // A tie between many projects means the article is about a country or design, not a project.
  return { n, hits: best.length <= MAX_PER_ARTICLE ? best.map((x) => x.p) : [], event: EVENT.test(n.title) };
});
const likely = matches.filter((m) => m.hits.length && m.event);
const possible = matches.filter((m) => m.hits.length && !m.event);
const unmatched = matches.filter((m) => !m.hits.length && m.event);

/* ---------- 2. passed targets ---------- */

/** Last day a possibly coarse date can mean: "2026-Q3" → 2026-09-30, "2030s" → 2039-12-31. */
function endOf(d: string) {
  const q = /^(\d{4})-Q([1-4])$/.exec(d);
  if (q) return `${q[1]}-${String(+q[2] * 3).padStart(2, "0")}-31`;
  const dec = /^(\d{3})0s$/.exec(d);
  if (dec) return `${dec[1]}9-12-31`;
  return d.length === 4 ? `${d}-12-31` : d.length === 7 ? `${d}-31` : d;
}
const bySlug = new Map(projects.map((p) => [p.slug, p]));
const passed = developments
  .filter((d) => d.date.basis != null && d.date.basis !== "actual" && endOf(d.date.date) < today && endOf(d.date.date) > daysBefore(730) && bySlug.has(d.projectSlug))
  .sort((a, b) => b.date.date.localeCompare(a.date.date));

/* ---------- 3. long unchecked ---------- */

const ACTIVE = new Set(["commissioning", "construction", "licensing"]);
const stale = projects
  .filter((p) => ACTIVE.has(p.stage) && p.provenance.lastVerified < daysBefore(STALE_DAYS))
  .sort((a, b) => a.provenance.lastVerified.localeCompare(b.provenance.lastVerified));

/* ---------- report ---------- */

/** Feed text goes into a public issue: no Markdown, HTML or @mentions from outside. */
const safe = (s: string) => s.replace(/[\\`*_[\]<>#|~]/g, "\\$&").replace(/@/g, "@\u200b").replace(/\s+/g, " ").trim();
const link = (p: Project) => `[${safe(p.shortName ?? p.name)}](${SITE}${p.slug})`;
const article = (n: NewsItem) => `[${safe(n.title)}](${encodeURI(decodeURI(n.url)).replace(/[()]/g, (c) => (c === "(" ? "%28" : "%29"))}) (${n.publishedAt.slice(0, 10)})`;
const out: string[] = [];
const section = (title: string, note: string, rows: string[]) => {
  if (!rows.length) return;
  out.push(`## ${title} (${rows.length})`, note, "", ...rows.slice(0, LIST_LIMIT), ...(rows.length > LIST_LIMIT ? [`- … ve ${rows.length - LIST_LIMIT} kayıt daha`] : []), "");
};
const newsRow = (m: (typeof matches)[number]) => `- [ ] ${m.hits.map(link).join(", ")} ← ${article(m.n)}`;

section("Değişmiş olabilecek projeler", "Bu haberler projedeki bir bilgiyi değiştirebilir.", likely.map(newsRow));
section("Eşleşmeyen önemli haberler", "Sitede olmayan yeni bir proje olabilir.", unmatched.map((m) => `- [ ] ${article(m.n)}`));
section("Tarihi geçmiş hedefler", "Hedef gerçekleşti mi, ertelendi mi bakılmalı.", passed.map((d) => `- [ ] ${link(bySlug.get(d.projectSlug)!)}: ${safe(d.name)} (${d.date.date})`));
// Report only when something is new this week; older open targets and the lists below are context.
if (likely.length || unmatched.length || passed.some((d) => endOf(d.date.date) >= daysBefore(days))) {
  section("Projeyle ilgili diğer haberler", "Büyük olasılıkla değişiklik gerektirmez.", possible.map(newsRow));
  section(`${STALE_DAYS} günden uzun süredir kontrol edilmeyen aktif projeler`, "En eskiler önce.", stale.map((p) => `- ${link(p)} (${p.provenance.lastVerified})`));
  console.log([`Son ${days} günün kontrol listesi, ${today}. Sitede hiçbir şey otomatik değişmedi.`, "", ...out].join("\n"));
}
