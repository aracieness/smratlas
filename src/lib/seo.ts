/** Search-snippet helpers. */

const BASE = "https://smratlas.com";

/** Shortens text to what search results show, ending on a sentence or a whole word. */
export function clip(text: string, max = 158): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const sentence = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("; "));
  if (sentence > max * 0.6) return `${cut.slice(0, sentence)}.`;
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:·—-]+$/, "").trimEnd()}…`;
}

/** Country name as used inside a sentence ("in the United Kingdom"). */
const WITH_ARTICLE = new Set(["US", "GB", "NL", "PH", "AE"]);
export const inCountry = (c: { code: string; name: string }) => (WITH_ARTICLE.has(c.code) ? `the ${c.name}` : c.name);

export const breadcrumbLd = (crumbs: { href: string; label: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: `${BASE}${c.href}` })),
});

export const faqLd = (faq: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

/** Drops the " · SMR Atlas" suffix when the title would be cut off in search results. */
export const pageTitle = (t: string) => (t.length > 52 ? { absolute: t } : t);
