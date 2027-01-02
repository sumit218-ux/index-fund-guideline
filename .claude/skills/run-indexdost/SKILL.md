---
name: run-indexdost
description: Run, serve, test, screenshot and drive the IndexDost website (index fund guide, SIP calculator, fund comparison). Use when asked to run or start the site, check a change in a real browser, take a screenshot, test phone or laptop layouts, or smoke test before publishing.
---

IndexDost is a static site: HTML pages at the repo root plus `assets/`, with no
build step and no dependencies. Drive it with
`.claude/skills/run-indexdost/driver.mjs`, which serves the pages the way Vercel
does and controls headless Chromium. Run everything from the repo root.

## Prerequisites

Node and Playwright with Chromium. Written on Node 22 with Playwright 1.63
preinstalled (Claude Code cloud container), so installing them is not covered
here. Check with:

```bash
node -e "console.log(require('playwright/package.json').version)"
```

## Run (agent path)

**Smoke test**, about 40 seconds. Loads every page at 375, 768 and 1366px, checks
all internal links, then uses the calculators, fund comparison and phone menu.
Exits 1 if anything fails.

```bash
node .claude/skills/run-indexdost/driver.mjs smoke
```

**Drive it yourself.** Commands come from stdin, one per line. The optional
argument is the window size (default 1366x850).

```bash
node .claude/skills/run-indexdost/driver.mjs 375x800 <<'EOF'
nav /compare-index-funds
wait-for .fund-card
fill #fund-search HDFC
text #fund-count
click "[data-preset=n500]"
wait 1200
count .cmp-card
screenshot compare-phone
nav /
range #s-yrs 30
text #s-total
errors
EOF
```

Screenshots go to `/tmp/run-indexdost/` (change with `SHOTS=dir`). Look at them.

| command | what it does |
|---|---|
| `nav <path>` | open a page, prints status and title |
| `click <sel>` / `fill <sel> <text>` / `select <sel> <value>` | use a control |
| `range <sel> <number>` | move a slider and fire its `input` event |
| `wait-for <sel>` / `wait <ms>` | wait |
| `scroll <sel>` | centre an element and let its animation finish |
| `text <sel>` / `count <sel>` / `eval <js>` | read the page |
| `screenshot [name]` / `full [name]` | visible area / whole page |
| `errors` | script errors and failed files since launch |

Put quotes around a selector with spaces when a value follows it.

**Drive a deployed site** (preview or live) with the same commands:

```bash
echo 'nav /compare-index-funds' | URL=https://indexdost.vercel.app node .claude/skills/run-indexdost/driver.mjs
```

## Run (human path)

```bash
node .claude/skills/run-indexdost/driver.mjs serve 4173
```

Open http://127.0.0.1:4173 and press Ctrl-C to stop.

## After changing a fund

Fund data lives in `assets/funds.js`. The plain table in
`compare-index-funds.html` is generated from it, and the smoke test fails if the
two differ. Rebuild it with:

```bash
node scripts/build_fund_table.mjs
```

## After changing site.css, site.js or funds.js

Browsers keep these for a day, so their links carry a fingerprint. Refresh it, or
returning visitors may see the old version for up to a day (the smoke test checks this):

```bash
node scripts/stamp_assets.mjs
```

## Gotchas

- **`python3 -m http.server` and `file://` do not work.** Links look like
  `/compare-index-funds` and rely on `cleanUrls` in `vercel.json`, so a plain
  server returns 404 for every page except the home page.
- **Sections are invisible until scrolled into view.** A full-page screenshot
  taken straight after loading is mostly black. Use `full`, which scrolls first.
- **Very tall blocks need the second reveal rule.** `assets/site.js` reveals an
  element when 18% of it is on screen, which the 18,000px fund table on phones can
  never reach. `ioTop` covers those by watching the top edge. If the smoke test
  reports "sections still invisible", look there first.
- **Numbers glide.** After tapping a SIP preset, wait about 900ms before reading
  `#s-total`. Setting a slider's value without an `input` event changes nothing;
  use `range`.
- **Four funds are already selected** on the compare page, so other cards' compare
  buttons are disabled until you `click #tray-clear`.
- **Inter is served from `assets/fonts`.** Nothing loads from Google Fonts any more. Font
  files are cached for a year, so give a changed font a new name (`.v2`).
- **`.vercelignore` lists `.claude`.** Keep it there, or this folder is uploaded
  with the public site.

## Troubleshooting

- **`Cannot find package 'playwright'`** from your own `.mjs` script: a global
  Playwright is found through `NODE_PATH`, which `import` ignores. Use
  `createRequire(import.meta.url)("playwright")`, as the driver does.
- **`locator.click: Timeout 8000ms exceeded`** on a fund card: its button is
  disabled because the comparison is full. Run `click #tray-clear` first.
