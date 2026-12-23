// Rebuilds the plain fund table in compare-index-funds.html from assets/funds.js,
// so search engines can read the list without running scripts.
// Run after changing any fund:  node scripts/build_fund_table.mjs
import { readFileSync, writeFileSync } from "node:fs";
const src = readFileSync("assets/funds.js", "utf8");
const pick = (name, open, close) => {
  const a = src.indexOf(`var ${name}=${open}`);
  const b = src.indexOf(`\n  ${close};`, a);
  if (a < 0 || b < 0) throw new Error(`Could not find ${name} in assets/funds.js`);
  return new Function(`return ${src.slice(a + `var ${name}=`.length, b)}\n${close}`)();
};
const CATS = pick("CATS", "{", "}"), F = pick("F", "[", "]");
if (process.argv.includes("--json")) { console.log(JSON.stringify(F)); process.exit(); }
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const pct = v => v == null ? "—" : v.toFixed(2) + "%";
const rows = Object.keys(CATS).flatMap(c => F.filter(f => f.c === c).sort((a, b) => a.ter - b.ter).map(f =>
  `<tr><td>${esc(f.n)}</td><td data-l="Index">${esc(CATS[c].label)}</td><td class="num" data-l="Direct fee">${pct(f.ter)}</td><td class="num" data-l="Tracking error">${pct(f.te)}</td><td class="num" data-l="Fund size">${f.aum == null ? "—" : "₹" + f.aum.toLocaleString("en-IN") + " cr"}</td></tr>`));
if (rows.length !== F.length) throw new Error("A fund has an unknown category");
const file = "compare-index-funds.html", page = readFileSync(file, "utf8");
const out = page.replace(/(<!-- FUND-TABLE:START -->)[\s\S]*(<!-- FUND-TABLE:END -->)/, (_, a, b) =>
  `${a}\n<table aria-label="All index funds">\n<thead><tr><th>Fund</th><th>Index</th><th class="num">Direct fee</th><th class="num">Tracking error</th><th class="num">Fund size</th></tr></thead>\n<tbody>\n${rows.join("\n")}\n</tbody></table>\n${b}`);
writeFileSync(file, out);
console.log(`${rows.length} funds written`);
