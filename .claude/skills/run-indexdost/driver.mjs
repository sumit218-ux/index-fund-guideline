#!/usr/bin/env node
// Serves this static site the way Vercel does and drives it in headless Chromium.
//   node driver.mjs smoke              every page x 3 widths, plus the main user flows
//   node driver.mjs [WIDTHxHEIGHT]     read commands from stdin (see HELP)
//   node driver.mjs serve [port]       server only
// Env: SHOTS=dir for screenshots, URL=https://... to drive a deployed site instead.
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { createInterface } from "node:readline";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const SHOTS = resolve(process.env.SHOTS || "/tmp/run-indexdost");
const PAGES = readdirSync(ROOT).filter(f => f.endsWith(".html")).map(f => f === "index.html" ? "/" : "/" + f.slice(0, -5));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".txt": "text/plain", ".xml": "application/xml" };

// vercel.json has cleanUrls:true and trailingSlash:false, so mirror those rules.
// The "headers" rules are applied too, for the catch-all source only.
const HEADERS = Object.fromEntries((JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8")).headers || [])
  .filter(h => h.source === "/(.*)").flatMap(h => h.headers.map(x => [x.key.toLowerCase(), x.value])));
function serve(port) {
  const server = createServer((req, res) => {
    const { pathname, search } = new URL(req.url, "http://x");
    let path; try { path = decodeURIComponent(pathname); } catch { res.writeHead(400).end(); return; }
    let clean = path.replace(/\.html$/, "");
    if (clean !== "/") clean = clean.replace(/\/+$/, "");
    if (clean === "/index") clean = "/";
    if (clean && clean !== path) { res.writeHead(308, { location: clean + search }).end(); return; }
    const base = join(ROOT, path === "/" ? "index.html" : path);
    const file = [base, base + ".html"].find(f => f.startsWith(ROOT + sep) && !f.slice(ROOT.length).includes(sep + ".") && existsSync(f) && statSync(f).isFile());
    if (!file) { res.writeHead(404).end("Not found"); return; }
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream", "cache-control": "no-store", ...HEADERS }).end(readFileSync(file));
  });
  return new Promise((ok, no) => server.once("error", no).listen(port, "127.0.0.1", () => ok(server)));
}

async function open(browser, base, width, height, opts = {}) {
  const page = await (await browser.newContext({ viewport: { width, height }, ...opts })).newPage();
  page.setDefaultTimeout(8000);
  page.errors = [];
  page.on("pageerror", e => page.errors.push("script: " + e.message));
  page.on("response", r => { if (r.url().startsWith(base) && r.status() >= 400) page.errors.push(r.status() + " " + r.url()); });
  // Google Fonts is the only outside request. Without it the page falls back to a system font.
  await page.route(u => !u.href.startsWith(base) && u.protocol.startsWith("http"), r => process.env.FONTS ? r.continue() : r.abort());
  return page;
}
const visit = (page, base, path) => page.goto(base + path, { waitUntil: "load" });
// Sections stay invisible until scrolled into view, so walk the page before a full screenshot.
async function reveal(page) {
  const h = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < h; y += 500) { await page.evaluate(y => scrollTo({ top: y, behavior: "instant" }), y); await page.waitForTimeout(60); }
  await page.waitForTimeout(1300);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
}
const setRange = (page, sel, v) => page.locator(sel).evaluate((el, v) => { el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); return el.value; }, v);
async function shot(page, name, fullPage = false) {
  mkdirSync(SHOTS, { recursive: true });
  const path = join(SHOTS, name.replace(/[^\w.-]/g, "_") + ".png");
  await page.screenshot({ path, fullPage });
  return path;
}

async function smoke(browser, base) {
  let failed = 0;
  const check = (name, ok, got = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || got === "" ? "" : "  got: " + JSON.stringify(got)}`); };
  const text = (p, s) => p.locator(s).textContent();

  // Every page at phone, tablet and laptop width.
  const links = new Set();
  await Promise.all([[375, 800], [768, 1000], [1366, 850]].map(async ([w, h]) => {
    const page = await open(browser, base, w, h);
    for (const path of PAGES) {
      page.errors.length = 0;
      await visit(page, base, path);
      await reveal(page);
      const r = await page.evaluate(() => ({
        over: document.documentElement.scrollWidth - innerWidth,
        hidden: [...document.querySelectorAll(".reveal")].filter(e => getComputedStyle(e).opacity < 0.99).length,
        links: [...document.querySelectorAll("a[href]")].map(a => a.href),
      }));
      r.links.filter(l => l.startsWith(base)).forEach(l => links.add(l));
      const bad = [...page.errors, ...(r.over > 0 ? [`${r.over}px sideways scroll`] : []), ...(r.hidden ? [`${r.hidden} sections still invisible`] : [])];
      check(`${w}px ${path}`, !bad.length, bad);
    }
  }));

  // Internal links, including #anchors.
  const page = await open(browser, base, 1366, 850), broken = [], seen = {};
  for (const l of links) {
    const [u, hash] = l.split("#");
    if (!(u in seen)) { const r = await page.request.get(u); seen[u] = r.ok() ? await r.text() : null; }
    if (seen[u] === null || (hash && !seen[u].includes(`id="${hash}"`))) broken.push(l);
  }
  check(`${links.size} internal links`, links.size > 0 && !broken.length, broken);

  // Home: SIP preset glides to the new amount, then the India/US switch.
  await visit(page, base, "/");
  const before = await text(page, "#s-total");
  await page.locator(".presets button").last().click();
  await page.waitForTimeout(900);
  check("SIP preset changes the total", (await page.inputValue("#s-amt")) === (await page.locator(".presets button").last().getAttribute("data-amt")) && (await text(page, "#s-total")) !== before, await text(page, "#s-total"));
  const spiva = await text(page, "#spiva-bars");
  await page.click("#spiva-us");
  check("India/US switch changes the bars", (await text(page, "#spiva-bars")) !== spiva);

  // Compare page: filter, show more, preset, clear.
  await visit(page, base, "/compare-index-funds");
  const cards = () => page.locator(".fund-card").count();
  const first = await cards();
  await page.click("#fund-more button");
  check("Show more adds fund cards", (await cards()) > first, [first, await cards()]);
  await page.fill("#fund-search", "UTI");
  const names = await page.locator(".fund-card").allTextContents();
  check("Search filters to UTI", names.length > 0 && names.every(n => n.includes("UTI")), names.length);
  await page.fill("#fund-search", "");
  await page.click('[data-preset="next50"]');
  await page.waitForTimeout(1200);
  const cmp = await page.locator(".cmp-card").allTextContents();
  check("Preset compares Next 50 funds", cmp.length > 1 && cmp.every(c => c.includes("Next 50")), cmp.length);
  console.log("      " + await shot(page, "smoke-compare"));
  await page.click("#tray-clear");
  check("Clear empties the comparison", (await page.locator(".cmp-card").count()) === 0);

  // Direct vs Regular and tax calculators.
  await visit(page, base, "/regular-to-direct-savings-calculator");
  const save = await text(page, "#d-lump-save");
  await setRange(page, "#d-regular", 2);
  check("Higher Regular fee changes the saving", (await text(page, "#d-lump-save")) !== save, save);
  await visit(page, base, "/index-fund-tax-india");
  const tax = await text(page, "#t-tax");
  await page.locator("#t-gain").evaluate(e => { e.value = e.max || 900000; e.dispatchEvent(new Event("input", { bubbles: true })); });
  check("Bigger gain changes the tax", (await text(page, "#t-tax")) !== tax, tax);

  // Back must not leave old results beside the values the browser puts back.
  await page.fill("#t-gain", "900000");
  const wanted = await text(page, "#t-tax");
  await visit(page, base, "/contact");
  await page.goBack();
  check("Tax still matches the gain after Back", (await page.inputValue("#t-gain")) !== "900000" || (await text(page, "#t-tax")) === wanted, await text(page, "#t-tax"));

  // Searches: articles really hide, and everyday fund searches find something.
  await visit(page, base, "/100-days");
  await page.fill("#days-search", "crypto");
  check("Article search hides the rest", (await page.locator(".day-card:visible").count()) === 1, await page.locator(".day-card:visible").count());
  await visit(page, base, "/compare-index-funds");
  for (const q of ["hdfc small cap", "nifty500", "sbi 500", "hdfc mutual fund"]) {
    await page.fill("#fund-search", q);
    check(`Fund search finds "${q}"`, (await cards()) > 0);
  }

  // Another site must not be able to show IndexDost inside its own page.
  const trap = createServer((_, res) => res.writeHead(200, { "content-type": "text/html" }).end(`<iframe src="${base}/contact"></iframe>`));
  await new Promise(ok => trap.listen(0, "127.0.0.1", ok));
  const bait = await (await browser.newContext()).newPage();
  await bait.goto(`http://127.0.0.1:${trap.address().port}/`);
  await bait.waitForTimeout(1000);
  const framed = await bait.frames()[1].title().catch(() => "");
  check("Other sites cannot frame the pages", !framed.includes("IndexDost"), framed);
  trap.close();
  const sent = (await page.request.get(base + "/")).headers();
  for (const h of ["content-security-policy", "x-content-type-options", "referrer-policy", "permissions-policy"]) check(`Header ${h}`, !!sent[h]);

  // Phone menu.
  const phone = await open(browser, base, 375, 800);
  await visit(phone, base, "/");
  await phone.click(".nav-toggle");
  await phone.waitForTimeout(800);
  check("Phone menu opens", (await phone.getAttribute(".nav-toggle", "aria-expanded")) === "true" && await phone.locator("nav .wrap a:not(.brand)").first().isVisible());
  console.log("      " + await shot(phone, "smoke-menu"));

  // Reduced motion must leave nothing hidden or moving.
  const calm = await open(browser, base, 1366, 850, { reducedMotion: "reduce" });
  await visit(calm, base, "/");
  await reveal(calm);
  check("Reduced motion: nothing animating", (await calm.evaluate(() => document.getAnimations().length)) === 0);
  check("No script errors in the flows", !page.errors.length && !phone.errors.length && !calm.errors.length, [...page.errors, ...phone.errors, ...calm.errors]);

  // The plain table must match funds.js. Rebuild it in a copy so the repo is untouched.
  if (!process.env.URL) {
    const tmp = mkdtempSync(join(tmpdir(), "indexdost-"));
    for (const f of ["assets", "scripts", "compare-index-funds.html"]) cpSync(join(ROOT, f), join(tmp, f), { recursive: true });
    execFileSync(process.execPath, ["scripts/build_fund_table.mjs"], { cwd: tmp });
    const f = "compare-index-funds.html";
    check("Fund table matches assets/funds.js (else run scripts/build_fund_table.mjs)", readFileSync(join(tmp, f), "utf8") === readFileSync(join(ROOT, f), "utf8"));
    rmSync(tmp, { recursive: true });
  }
  console.log(failed ? `\n${failed} FAILED` : "\nALL PASSED");
  return failed ? 1 : 0;
}

const HELP = `nav <path> | click <sel> | fill <sel> <text> | range <sel> <number> | select <sel> <value>
wait-for <sel> | wait <ms> | scroll <sel> | text <sel> | count <sel> | eval <js>
screenshot [name] | full [name] | errors | help | quit   (selectors with spaces: "double quotes")`;
async function repl(browser, base, size) {
  const [w, h] = (size || "1366x850").split("x").map(Number);
  const page = await open(browser, base, w, h);
  let n = 0, bad = 0;
  const run = async (cmd, rest) => {
    const m = rest.match(/^"([^"]*)"\s*(.*)$/) || rest.match(/^(\S*)\s*(.*)$/), sel = m[1], arg = m[2];
    switch (cmd) {
      case "nav": { const r = await visit(page, base, rest || "/"); return `${r.status()} ${await page.title()}`; }
      case "click": await page.locator(rest.replace(/^"(.*)"$/, "$1")).first().click(); return "ok";
      case "fill": await page.fill(sel, arg); return "ok";
      case "range": return "now " + await setRange(page, sel, arg);
      case "select": await page.selectOption(sel, arg); return "ok";
      case "wait-for": await page.locator(rest.replace(/^"(.*)"$/, "$1")).first().waitFor(); return "ok";
      case "wait": await page.waitForTimeout(+rest); return "ok";
      case "scroll": await page.locator(rest.replace(/^"(.*)"$/, "$1")).first().evaluate(e => e.scrollIntoView({ block: "center", behavior: "instant" })); await page.waitForTimeout(1300); return "ok";
      case "text": return (await page.locator(rest.replace(/^"(.*)"$/, "$1")).allInnerTexts()).join("\n");
      case "count": return String(await page.locator(rest.replace(/^"(.*)"$/, "$1")).count());
      case "eval": return JSON.stringify(await page.evaluate(rest));
      case "screenshot": return shot(page, rest || `shot-${++n}`);
      case "full": await reveal(page); return shot(page, rest || `full-${++n}`, true);
      case "errors": if (page.errors.length) bad = 1; return page.errors.join("\n") || "none";
      case "help": return HELP;
      default: throw new Error("unknown command, try help");
    }
  };
  for await (const line of createInterface({ input: process.stdin })) {
    const [, cmd, rest] = line.trim().match(/^(\S*)\s*(.*)$/);
    if (!cmd || cmd.startsWith("#")) continue;
    if (cmd === "quit") break;
    try { console.log(`> ${line.trim()}\n${await run(cmd, rest)}`); }
    catch (e) { bad = 1; console.log(`> ${line.trim()}\nERROR ${e.message.split("\n")[0]}`); }
  }
  return bad;
}

const [mode, arg] = process.argv.slice(2);
if (mode === "serve") {
  const s = await serve(+(arg || 4173));
  console.log(`http://127.0.0.1:${s.address().port}`);
} else {
  // require(), not import: a globally installed Playwright is only visible through NODE_PATH.
  const { chromium } = createRequire(import.meta.url)("playwright");
  const server = process.env.URL ? null : await serve(0);
  const base = process.env.URL ? process.env.URL.replace(/\/$/, "") : `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  let code = 1;
  try { code = mode === "smoke" ? await smoke(browser, base) : await repl(browser, base, mode); }
  finally { await browser.close(); server?.close(); }
  process.exit(code);
}
