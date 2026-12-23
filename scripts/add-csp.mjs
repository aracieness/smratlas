// GitHub Pages cannot send custom response headers, so the Content-Security-Policy goes into
// each exported page as a <meta> tag. Inline scripts are allowed by hash only.
// (frame-ancestors, HSTS and nosniff do not work in a <meta> tag; they need a proxy or another host.)
// A new external script, image host or API must be added below, or browsers will block it.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const INLINE = /<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g;
const policy = (hashes) =>
  [
    "default-src 'self'",
    `script-src 'self' https://static.cloudflareinsights.com/beacon.min.js ${hashes.join(" ")}`, // Cloudflare Web Analytics
    "style-src 'self' 'unsafe-inline'", // React and MapLibre set style attributes
    "img-src 'self' data: blob: https://www.world-nuclear-news.org",
    "font-src 'self'",
    "connect-src 'self' https://formsubmit.co https://cloudflareinsights.com",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "frame-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
  ].join("; ");

let pages = 0;
for (const e of readdirSync("out", { recursive: true, withFileTypes: true })) {
  if (!e.isFile() || !e.name.endsWith(".html")) continue;
  const p = join(e.parentPath, e.name);
  const html = readFileSync(p, "utf8");
  if (!html.includes("<head>") || html.includes('http-equiv="Content-Security-Policy"')) continue;
  // JSON-LD blocks are data, not code, and need no hash.
  const hashes = new Set([...html.matchAll(INLINE)].filter((m) => !m[0].startsWith('<script type="application/ld+json"')).map((m) => `'sha256-${createHash("sha256").update(m[1]).digest("base64")}'`));
  const tags = `<meta http-equiv="Content-Security-Policy" content="${policy([...hashes])}"/><meta name="referrer" content="strict-origin-when-cross-origin"/>`;
  writeFileSync(p, html.replace("<head>", () => `<head>${tags}`));
  pages++;
}
console.log(`✓ added Content-Security-Policy to ${pages} pages`);
