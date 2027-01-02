#!/usr/bin/env node
// Browsers keep site.css, site.js and funds.js for a day (see vercel.json). This puts a short
// fingerprint of each file in its link (site.css?v=1a2b3c4d), so a changed file is fetched at once.
// Run it after editing any of them:   node scripts/stamp_assets.mjs
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

const files = ["site.css", "site.js", "funds.js"];
const stamp = Object.fromEntries(files.map(f => [f, createHash("sha256").update(readFileSync(`assets/${f}`)).digest("hex").slice(0, 8)]));
const pages = [".", "100-days"].flatMap(d => readdirSync(d).filter(f => f.endsWith(".html")).map(f => `${d}/${f}`));
let changed = 0;
for (const page of pages) {
  const before = readFileSync(page, "utf8");
  const after = before.replace(/(["'])\/assets\/(site\.css|site\.js|funds\.js)(\?v=\w+)?\1/g, (_, q, f) => `${q}/assets/${f}?v=${stamp[f]}${q}`);
  if (after !== before) { writeFileSync(page, after); changed++; }
}
console.log(`${changed} of ${pages.length} pages updated`);
