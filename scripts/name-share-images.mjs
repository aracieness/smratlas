// Static export writes share images as extensionless files (…/opengraph-image).
// GitHub Pages serves those without an image type, so LinkedIn and others may ignore them.
// Add a .png copy and point the page metadata at it.
import { copyFileSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

let images = 0;
let pages = 0;
for (const e of readdirSync("out", { recursive: true, withFileTypes: true })) {
  if (!e.isFile()) continue;
  const p = join(e.parentPath, e.name);
  if (e.name === "opengraph-image") {
    copyFileSync(p, `${p}.png`);
    images++;
  } else if (e.name.endsWith(".html")) {
    const s = readFileSync(p, "utf8");
    const t = s.replace(/(<meta (?:property|name)="(?:og|twitter):image" content="[^"?]*\/opengraph-image)(?=["?])/g, "$1.png");
    if (t !== s) {
      writeFileSync(p, t);
      pages++;
    }
  }
}
console.log(`✓ named ${images} share images, updated ${pages} pages`);
