import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { PAGES } from './site';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const scan = async (page: Page) => (await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')}`);

for (const path of [...PAGES, '/no-such-page/']) {
  test(`axe: ${path}`, async ({ page }) => {
    await page.goto(path, { waitUntil: 'networkidle' });
    expect(await scan(page)).toEqual([]);
  });
}

test('axe: every roof-type tab panel', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  for (const name of ['Clay & concrete tiles', 'Flat roof', 'Standing-seam metal']) {
    await page.getByRole('tab', { name: new RegExp(name) }).click();
    expect(await scan(page)).toEqual([]);
  }
});

test('axe: the request form, step by step, with errors showing, the urgent notice, and the receipt', async ({ page, browserName }) => {
  // Firefox 159 (Playwright's build) crashes the page when the form moves to its next step after axe-core
  // has run on it (Phase 07B, docs/TESTING.md; the same steps WITHOUT axe pass in Firefox, and axe on every
  // page passes in Firefox). A test-tool crash, not a visitor-facing one: kept in Chromium and WebKit.
  test.skip(browserName === 'firefox', 'Firefox crashes after axe-core runs mid-form (test tooling, documented in docs/TESTING.md)');
  // Five full axe scans: WebKit under a three-browser parallel run needs more than the default 45 s.
  test.setTimeout(120_000);
  await page.goto('/quote/?service=roof-repairs', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Continue' }).click(); // errors shown
  expect(await scan(page)).toEqual([]);
  await page.getByRole('radio', { name: 'Detached house' }).check();
  await page.getByRole('checkbox', { name: 'Loose ridge or hip' }).check();
  await page.getByRole('group', { name: 'Is water coming in at the moment?' }).getByRole('radio', { name: 'Yes' }).check();
  await page.getByRole('radio', { name: /A small area/ }).check();
  expect(await scan(page)).toEqual([]); // the urgent notice is showing
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Area or town').fill('Leith');
  await page.getByRole('button', { name: 'Continue' }).click();
  expect(await scan(page)).toEqual([]);
  await page.getByLabel('Your name').fill('Alex Example');
  await page.getByRole('textbox', { name: /^Phone/ }).fill('0131 496 0777');
  await page.getByRole('button', { name: 'Continue' }).click();
  expect(await scan(page)).toEqual([]);
  await page.getByRole('button', { name: 'Send request' }).click();
  await expect(page.locator('.receipt')).toBeVisible();
  expect(await scan(page)).toEqual([]);
});

test('keyboard: the skip link leads to the content and focus is always visible', async ({ page, browserName }) => {
  // Safari moves focus to links only with Option+Tab (its default setting).
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.keyboard.press(tab);
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press(tab);
    const outline = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return 'none';
      const s = getComputedStyle(el);
      return s.outlineStyle === 'none' || s.outlineWidth === '0px' ? 'none' : s.outlineStyle;
    });
    expect(outline).not.toBe('none');
  }
});

test('reduced motion: no transition or drawing animation runs', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/', { waitUntil: 'networkidle' });
  const arrow = await page.locator('.link-arrow').first().evaluate((el) => getComputedStyle(el, '::after').transitionDuration);
  expect(arrow).toBe('0s');
  const layer = await page.locator('.rs-panel:not([hidden]) .rs-layer').first().evaluate((el) => getComputedStyle(el).animationName);
  expect(layer).toBe('none');
  await context.close();
});

test('motion is allowed otherwise: the section drawing builds up layer by layer', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'no-preference' });
  const page = await context.newPage();
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(await page.locator('.rs-panel:not([hidden]) .rs-layer').first().evaluate((el) => getComputedStyle(el).animationName)).toBe('rs-in');
  await context.close();
});

test('touch targets: links and buttons in the header, form and footer are at least 44 px high', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ['/', '/quote/', '/projects/plain-clay-tiles-on-new-battens/', '/services/roof-repairs/']) {
    await page.goto(path, { waitUntil: 'networkidle' });
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('header a, header summary, main button, main .choice, main .link-arrow, footer a, .crumbs a, .rs-tab')]
        .filter((el) => el.offsetParent !== null)
        .filter((el) => el.getBoundingClientRect().height < 44)
        .map((el) => `${el.tagName.toLowerCase()}.${el.className}: ${Math.round(el.getBoundingClientRect().height)}px "${el.textContent?.trim().slice(0, 30)}"`),
    );
    expect(small, path).toEqual([]);
  }
});
