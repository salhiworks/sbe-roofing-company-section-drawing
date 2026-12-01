#!/usr/bin/env node
// Measures the `size-adjust` of each metric-matched fallback face in
// src/styles/index.css: the width of sample text set in Archivo (the web font)
// at a given width (font-stretch) and weight, divided by the width of the same
// text in the local fallback font at the same size. Run against a served build
// (it loads the site's own Archivo):
//
//   npm run build:demo && node scripts/serve.mjs dist --port 4182 &
//   node scripts/measure-fonts.mjs [http://127.0.0.1:4182/]
//
// Needs Playwright's Chromium (npx playwright install chromium). Prints one
// line per case; copy the percentages into the @font-face rules.
import { chromium } from '@playwright/test';

const url = process.argv[2] ?? 'http://127.0.0.1:4182/';
const SAMPLES = [
  'Every roof is read before it is repaired.',
  'Roof inspections, repairs and replacement for pitched and flat roofs: slate, tiles, leadwork, chimneys and gutters.',
  'Natural slate · Clay & concrete tiles · Flat roof · Standing-seam metal',
  'VERGE & VALLEY 0131 496 0732 Request an inspection',
];
// Display sizes are measured on headline-like sentences (the hero, page titles), with the display's letter-spacing.
const HEADLINES = ['Every roof is read before it is repaired.', 'Ask for an inspection or a quotation', 'Tell us what the roof is doing.', 'Plain clay tiles on new battens'];
const CASES = [
  { use: 'labels (condensed capitals)', stretch: 72, weight: 650, upper: true, fallback: "'Arial Narrow Bold', 'Arial Narrow'", fallbackWeight: 700 },
  { use: 'text (regular)', stretch: 100, weight: 400, fallback: 'Arial', fallbackWeight: 400 },
  { use: 'text (semibold)', stretch: 100, weight: 620, fallback: 'Arial', fallbackWeight: 700 },
  { use: 'sub-headings (112%)', stretch: 112, weight: 640, fallback: 'Arial', fallbackWeight: 700 },
  { use: 'sub-headings (118%)', stretch: 118, weight: 640, fallback: "'Arial Black'", fallbackWeight: 900, samples: HEADLINES, spacing: '-0.015em' },
  { use: 'display (125%)', stretch: 125, weight: 640, fallback: "'Arial Black'", fallbackWeight: 900, samples: HEADLINES, spacing: '-0.025em' },
  { use: 'wordmark (125%, 760)', stretch: 125, weight: 760, upper: true, fallback: "'Arial Black'", fallbackWeight: 900 },
];

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(url, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
const results = await page.evaluate(
  async ({ CASES, SAMPLES }) => {
    const measure = (family, stretch, weight, text, upper, spacing = '0') => {
      const span = document.createElement('span');
      span.textContent = text;
      Object.assign(span.style, { position: 'absolute', whiteSpace: 'nowrap', fontFamily: family, fontStretch: `${stretch}%`, fontWeight: String(weight), fontSize: '100px', textTransform: upper ? 'uppercase' : 'none', letterSpacing: spacing });
      document.body.append(span);
      const w = span.getBoundingClientRect().width;
      span.remove();
      return w;
    };
    const out = [];
    for (const c of CASES) {
      await document.fonts.load(`${c.weight} 100px 'Archivo Variable'`);
      let web = 0;
      let local = 0;
      for (const t of c.samples ?? SAMPLES) {
        web += measure("'Archivo Variable'", c.stretch, c.weight, t, c.upper, c.spacing);
        local += measure(c.fallback, 100, c.fallbackWeight, t, c.upper, c.spacing);
      }
      out.push({ use: c.use, fallback: c.fallback, sizeAdjust: `${((web / local) * 100).toFixed(1)}%` });
    }
    return out;
  },
  { CASES, SAMPLES },
);
console.table(results);
await browser.close();
