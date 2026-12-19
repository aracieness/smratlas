// Static export writes prefetch segments as  route/__next.a/b/__PAGE__.txt
// but the client router requests            route/__next.a.b.__PAGE__.txt
// Static hosts (GitHub Pages) have no rewrites, so write the flat copy too.
import { copyFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const OUT = "out";
let n = 0;
const files = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? files(join(d, f)) : [join(d, f)]));
const walk = (d) => {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (!statSync(p).isDirectory()) continue;
    if (f.startsWith("__next.")) {
      for (const file of files(p)) {
        copyFileSync(file, join(d, `${f}.${relative(p, file).split(sep).join(".")}`));
        n++;
      }
    } else walk(p);
  }
};
walk(OUT);
console.log(`✓ flattened ${n} prefetch segment files`);
