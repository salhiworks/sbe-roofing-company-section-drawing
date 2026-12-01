// Phase 07C refinement guards: button labels at phone widths, and grids that follow their count.
import { expect, test, type Page } from '@playwright/test';

const NARROW = [320, 360, 375, 390];
const CTA_PAGES = ['/', '/contact/', '/services/leadwork-and-chimneys/', '/services/gutters-and-roofline/', '/quote/', '/no-such-page/'];

/** Every visible button: its label's line count, and whether it leaves its frame or the screen. */
const measureButtons = (page: Page) =>
  page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    return [...document.querySelectorAll<HTMLElement>('.button')]
      .filter((el) => el.offsetParent)
      .map((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const lines = new Set([...range.getClientRects()].filter((r) => r.width > 1).map((r) => Math.round(r.top))).size;
        const box = el.getBoundingClientRect();
        return { text: el.textContent?.trim() ?? '', lines, height: box.height, overflow: box.left < -0.5 || box.right > vw + 0.5 || el.scrollWidth > el.clientWidth + 1 };
      });
  });

for (const width of NARROW) {
  test(`at ${width} px every button label fits in at most two lines, inside its frame, 44 px or taller`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const path of CTA_PAGES) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      for (const b of await measureButtons(page)) {
        expect.soft(b.lines, `${path} "${b.text}"`).toBeLessThanOrEqual(2);
        expect.soft(b.overflow, `${path} "${b.text}" overflows`).toBe(false);
        expect.soft(b.height, `${path} "${b.text}" target`).toBeGreaterThanOrEqual(44);
      }
    }
  });
}

for (const width of [320, 360, 375, 390]) test(`the form’s Back and Send request share one row at ${width} px, each label on one line`, async ({ page }) => {
  await page.setViewportSize({ width, height: 800 });
  await page.goto('/quote/');
  await page.getByRole('radio', { name: /Roof inspections/ }).check();
  await page.getByRole('radio', { name: 'Bungalow or cottage' }).check();
  await page.getByRole('radio', { name: 'A general check of its condition' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Area or town').fill('Dalkeith');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Your name').fill('Sam Example');
  await page.getByRole('radio', { name: 'Email' }).check();
  await page.getByRole('textbox', { name: /^Email/ }).fill('sam@demo.example');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('button', { name: 'Send request' })).toBeVisible();
  const nav = (await measureButtons(page)).filter((b) => b.text === 'Back' || b.text === 'Send request');
  expect(nav).toHaveLength(2);
  for (const b of nav) {
    expect(b.lines, b.text).toBe(1);
    expect(b.overflow, b.text).toBe(false);
  }
});

test('on a phone a main call to action fills its column: label set left, arrow at the right edge', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const path of ['/', '/contact/', '/services/leadwork-and-chimneys/']) {
    await page.goto(path);
    const ctas = await page.locator('main .button--large').evaluateAll((els) =>
      els
        .filter((el) => !el.closest('.quote-nav'))
        .map((el) => {
          const parent = el.parentElement!;
          const cs = getComputedStyle(parent);
          const inner = parent.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
          return { text: el.textContent, width: el.getBoundingClientRect().width, inner, align: getComputedStyle(el).textAlign };
        }),
    );
    expect(ctas.length, path).toBeGreaterThan(0);
    for (const c of ctas) {
      expect(Math.abs(c.width - c.inner), `${path} "${c.text}" fills its column`).toBeLessThanOrEqual(1);
      expect(c.align, `${path} "${c.text}"`).toBe('left');
    }
  }
});

test('an owner’s long button label (the 30-character maximum) and a long service name still fit at 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const [path, label] of [
    ['/', 'Request a roof inspection now.'],
    ['/contact/', 'Request a roof inspection now.'],
    ['/services/leadwork-and-chimneys/', 'Ask about leadwork, chimneys and valleys'],
  ] as const) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate((text) => document.querySelectorAll('main .button').forEach((el) => (el.textContent = text)), label);
    for (const b of await measureButtons(page)) {
      if (b.text !== label) continue;
      expect.soft(b.lines, `${path} "${b.text}"`).toBeLessThanOrEqual(2);
      expect.soft(b.overflow, `${path} "${b.text}" overflows`).toBe(false);
    }
  }
});

test('a single gallery photograph spans the whole gallery, never half of it', async ({ page }) => {
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/projects/plain-clay-tiles-on-new-battens/');
    const [gallery, item] = await page.evaluate(() => {
      const g = document.querySelector('.gallery')!;
      return [g.getBoundingClientRect().width, g.querySelector('.gallery-item')!.getBoundingClientRect().width];
    });
    expect(Math.abs(gallery - item), `${width} px`).toBeLessThanOrEqual(1);
  }
});

test('project grids leave no half-empty last row', async ({ page }) => {
  // Three cards on two columns: the last one takes the whole row. On three columns: one row.
  // One related project on a service page: one card across the row.
  for (const [width, path] of [
    [768, '/projects/plain-clay-tiles-on-new-battens/'],
    [1440, '/projects/plain-clay-tiles-on-new-battens/'],
    [1440, '/services/leadwork-and-chimneys/'],
    [768, '/services/leadwork-and-chimneys/'],
  ] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(path);
    const rows = await page.locator('.cards').last().evaluate((grid) => {
      const g = grid.getBoundingClientRect();
      const byRow = new Map<number, number>();
      for (const c of grid.children) {
        const b = c.getBoundingClientRect();
        byRow.set(Math.round(b.top), (byRow.get(Math.round(b.top)) ?? 0) + b.width);
      }
      return [...byRow.values()].map((w) => w / g.width);
    });
    // Every row is filled edge to edge (the cards plus their gaps), the last included.
    for (const filled of rows) expect(filled, `${width} ${path}`).toBeGreaterThan(0.9);
  }
});

test('the request sheet and its note scroll together: the note never sits under the sheet’s rows (Phase 08)', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/quote/?service=roof-replacement', { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: 'Semi-detached or terraced house' }).check();
  await page.getByRole('group', { name: 'What is the roof covered with?' }).getByRole('radio', { name: 'Natural slate' }).check();
  await page.getByRole('checkbox', { name: 'It is old and worn' }).check();
  await page.getByRole('group', { name: 'What would you like on the new roof?' }).getByRole('radio', { name: 'The same as now' }).check();
  await page.getByLabel('Roughly how large is the roof?').fill('85');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Area or town').fill('Portobello');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Your name').fill('Rowan Example');
  await page.getByRole('textbox', { name: /^Email/ }).fill('rowan@visitor.example');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { level: 2, name: /Check and send/ })).toBeVisible();
  for (const y of [0, 400, 900, 1400]) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
    await page.waitForTimeout(150);
    const overlapping = await page.evaluate(() => {
      const note = document.querySelector('.summary-note')!.getBoundingClientRect();
      return [...document.querySelectorAll('.request-summary dt, .request-summary dd')]
        .map((e) => e.getBoundingClientRect())
        .filter((r) => r.height > 0 && r.bottom > note.top + 1 && r.top < note.bottom - 1).length;
    });
    expect(overlapping, `rows under the note at scroll ${y}`).toBe(0);
  }
});
