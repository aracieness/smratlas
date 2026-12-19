// Copies MapLibre's self-contained module worker into /public so the bundler
// doesn't need to resolve it (Turbopack can't serve its import.meta.url worker).
// Runs automatically before `dev` and `build`, so it always matches the installed version.
import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync("public/vendor", { recursive: true });
copyFileSync("node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", "public/vendor/maplibre-gl-worker.mjs");
console.log("✓ copied maplibre-gl-worker.mjs → public/vendor/");
