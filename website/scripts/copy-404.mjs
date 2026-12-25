// Copies dist/index.html → dist/404.html (GitHub Pages SPA fallback, master
// prompt §5) and guards the asset-path deployment rule:
//   every asset URL must be relative (./assets/…, assets/…) OR start with the
//   configured base (VITE_BASE, e.g. /architecture-mastery/). The broken case
//   the guard exists for is a bare root-absolute URL like /assets/… that
//   ignores the repository sub-path.
import { copyFileSync, readFileSync } from "node:fs";

const base = process.env.VITE_BASE ?? "/";
const html = readFileSync("dist/index.html", "utf-8");
copyFileSync("dist/index.html", "dist/404.html");

const urls = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
const broken = urls.filter((u) => u.startsWith("/") && !u.startsWith(base));
if (broken.length > 0) {
  console.error(`❌ asset URLs ignore the base "${base}": ${broken.join(", ")}`);
  process.exit(1);
}
console.log(`✅ dist/404.html written; all asset URLs honour base "${base}"`);
