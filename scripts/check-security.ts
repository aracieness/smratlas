/**
 * Security regression checks.   Run after a build: npm run check:security
 *  1. Feed links and images are accepted only from the publisher's own https site.
 *  2. Every URL in the data is http(s), so no record can inject a javascript: link.
 *  3. Every exported page has a CSP that covers all of its inline scripts and allows no 'unsafe-inline' script.
 *  4. No private or source files were exported.
 */
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import * as data from "../src/data";
import { isPublisherUrl, parseRss } from "../src/lib/news-core";

const errors: string[] = [];
const check = (ok: boolean, message: string) => ok || errors.push(message);

/* 1. feed */
for (const bad of ["javascript:alert(1)", "http://www.world-nuclear-news.org/x", "https://evil.example/x", "https://world-nuclear-news.org.evil.example/x", "https://evilworld-nuclear-news.org/x", "https://a@www.world-nuclear-news.org/x", "data:text/html,x", ""])
  check(!isPublisherUrl(bad), `feed URL wrongly accepted: ${bad}`);
check(isPublisherUrl("https://www.world-nuclear-news.org/articles/x"), "publisher URL rejected");
const item = (link: string, image: string) => `<item><title>T</title><link>${link}</link><pubDate>Mon, 21 Dec 2026 10:00:00 GMT</pubDate><wnn:articleImage>${image}</wnn:articleImage></item>`;
check(parseRss(item("https://evil.example/x", "")).length === 0, "off-site feed item accepted");
const [kept] = parseRss(item("https://www.world-nuclear-news.org/articles/x", "https://evil.example/i.png"));
check(kept != null && kept.image === undefined, "off-site feed image accepted");

/* 2. data URLs */
let urls = 0;
const walk = (v: unknown, path: string) => {
  if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
  else if (v && typeof v === "object")
    for (const [k, x] of Object.entries(v)) {
      if (typeof x === "string" && /url$|^website$/i.test(k)) {
        urls++;
        check(/^(https?:\/\/|\/)/i.test(x), `unsafe URL at ${path}.${k}`);
      } else walk(x, `${path}.${k}`);
    }
};
walk(data, "data");
walk(JSON.parse(readFileSync("src/data/design-images.json", "utf8")), "design-images");
walk(JSON.parse(readFileSync("src/data/news/wnn-archive.json", "utf8")), "news");

/* 3–4. export */
const ANALYTICS = "https://static.cloudflareinsights.com/beacon.min.js"; // the only outside script allowed
let pages = 0;
if (!existsSync("out")) errors.push("out/ is missing: run the build first");
else {
  for (const e of readdirSync("out", { recursive: true, withFileTypes: true })) {
    if (!e.isFile()) continue;
    const p = join(e.parentPath, e.name);
    check(!/\.(env.*|pem|key|ts|tsx|tgz|js\.map|css\.map)$/.test(e.name), `private file exported: ${p}`);
    if (!e.name.endsWith(".html")) continue;
    const html = readFileSync(p, "utf8");
    if (!html.includes("<head>")) continue; // search-engine verification file
    pages++;
    const csp = /^<!DOCTYPE html><html[^>]*><head><meta http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(html)?.[1];
    if (!csp) {
      errors.push(`no CSP at the start of <head>: ${p}`);
      continue;
    }
    const scriptSrc = /script-src ([^;]*)/.exec(csp)![1];
    check(!/unsafe-|\*|https?:/.test(scriptSrc.replace(ANALYTICS, "")), `weak script-src: ${p}`);
    for (const m of html.matchAll(/<script(?![^>]*\ssrc=)([^>]*)>([\s\S]*?)<\/script>/g))
      if (!m[1].includes("ld+json")) check(scriptSrc.includes(createHash("sha256").update(m[2]).digest("base64")), `inline script not covered by CSP: ${p}`);
    check(!/<[^>]+\son(?:click|load|error|mouseover|focus)=/i.test(html.replace(/<script[\s\S]*?<\/script>/g, "")), `inline event handler: ${p}`);
  }
}

if (errors.length) {
  console.error(`✗ ${errors.length} security problem(s)\n${[...new Set(errors)].slice(0, 30).map((e) => `  - ${e}`).join("\n")}`);
  process.exit(1);
}
console.log(`✓ security OK — feed filter, ${urls} data URLs, CSP on ${pages} pages, no private files exported`);
