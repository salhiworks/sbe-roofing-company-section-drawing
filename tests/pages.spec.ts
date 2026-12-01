import { expect, test } from '@playwright/test';
import { collectErrors, isDemoBuild, PAGES, sideways, solidPng, WIDTHS } from './site';

test.describe('every page', () => {
  for (const path of PAGES) {
    test(`${path} — one h1, no errors, every image described, nothing sideways`, async ({ page }) => {
      const errors = collectErrors(page);
      const response = await page.goto(path, { waitUntil: 'networkidle' });
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('main')).toBeVisible();
      // Every image has an alternative text attribute (empty only when a link or caption already names it).
      expect(await page.locator('img:not([alt])').count()).toBe(0);
      // Every drawing is named for assistive technology.
      for (const svg of await page.locator('svg[role="img"]').all()) expect(await svg.getAttribute('aria-labelledby')).toBeTruthy();
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        expect(await sideways(page), `${path} at ${width}px`).toBeLessThanOrEqual(0);
      }
      expect(errors).toEqual([]);
    });
  }
});

test('a built page is drawn once: when nothing changed since the build, its live refresh changes nothing', async ({ page }) => {
  for (const path of ['/', '/projects/plain-clay-tiles-on-new-battens/', '/services/roof-repairs/', '/quote/']) {
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('data-live-data', 'unchanged');
  }
});

test('an unknown address answers 404 with a "Page not found" page and the way back', async ({ page }) => {
  const errors = collectErrors(page);
  const response = await page.goto('/no-such-page/', { waitUntil: 'networkidle' });
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Home' }).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('the title-block header: the menu works on a phone, and the current page is marked', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/about/');
  const menu = page.locator('.tb-menu summary');
  await expect(menu).toBeVisible();
  await menu.click();
  const about = page.locator('.tb-menu').getByRole('link', { name: 'About' });
  await expect(about).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('.tb-menu').getByRole('link', { name: /Request an inspection/ })).toBeVisible();
  await page.locator('.tb-menu').getByRole('link', { name: 'Services' }).click();
  await expect(page).toHaveURL(/\/services\/$/);
});

test('the header on a wide screen carries the phone and the request link', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const header = page.locator('header.titleblock');
  await expect(header.getByRole('link', { name: '0131 496 0732' })).toBeVisible();
  await expect(header.getByRole('link', { name: /Request an inspection/ })).toBeVisible();
});

test('the roof section: tabs by roof type, drawn layers numbered and named, arrows move between them', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const tabs = page.getByRole('tablist', { name: 'Roof types' });
  await expect(tabs.getByRole('tab')).toHaveCount(4);
  const slate = tabs.getByRole('tab', { name: /Natural slate/ });
  await expect(slate).toHaveAttribute('aria-selected', 'true');
  const panel = page.getByRole('tabpanel', { name: /Natural slate/ });
  await expect(panel).toBeVisible();
  await expect(panel.getByRole('list', { name: /Layers of a natural slate roof/ }).getByRole('listitem')).toHaveCount(5);
  await expect(panel.locator('svg .rs-layer')).toHaveCount(5);
  await expect(panel.locator('svg .rs-tag')).toHaveCount(5);
  // Keyboard: the arrow keys move between roof types (roving tab index).
  await slate.focus();
  await page.keyboard.press('ArrowRight');
  const tiles = tabs.getByRole('tab', { name: /Clay & concrete tiles/ });
  await expect(tiles).toBeFocused();
  await expect(tiles).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel', { name: /Clay & concrete tiles/ })).toContainText('Tiling battens');
  await expect(panel).toBeHidden();
  await page.keyboard.press('End');
  await expect(tabs.getByRole('tab', { name: /Standing-seam metal/ })).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowRight');
  await expect(slate).toHaveAttribute('aria-selected', 'true');
  // A click selects too; the flat roof is drawn with its membrane on top.
  await tabs.getByRole('tab', { name: /Flat roof/ }).click();
  await expect(page.getByRole('tabpanel', { name: /Flat roof/ })).toContainText('Joists laid to a fall');
});

test('the flat-roofs service is illustrated by its section drawing, not a borrowed photograph', async ({ page }) => {
  await page.goto('/services/flat-roofs/');
  const figure = page.locator('.service-hero-media svg[role="img"]');
  await expect(figure).toBeVisible();
  await expect(page.locator('.service-hero-media img')).toHaveCount(0);
});

test('projects: filtering by service, and the demonstration label on every project', async ({ page }) => {
  test.skip(!(await page.goto('/').then(() => isDemoBuild(page))), 'demo build only');
  await page.goto('/projects/', { waitUntil: 'networkidle' });
  await expect(page.locator('.project-card')).toHaveCount(6);
  await page.getByRole('button', { name: 'Roof replacement' }).click();
  await expect(page.locator('.project-card')).toHaveCount(2);
  await expect(page.getByRole('status')).toHaveText('2 projects shown');
  await page.getByRole('button', { name: 'All' }).click();
  await expect(page.locator('.project-card')).toHaveCount(6);
  await expect(page.locator('.project-card .tag--quiet').first()).toHaveText('Demonstration');
  await page.goto('/projects/chimney-stacks-on-a-slate-roof/');
  await expect(page.getByText("Demonstration project — stock photographs, not this business's own work.")).toBeVisible();
  await expect(page.locator('.hero-strip, .demo-note').first()).toBeVisible();
});

test('the home photograph says it is a demonstration photograph', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.hero-strip')).toContainText('Demonstration photograph');
});

test('before and after: an owner pairs two photos, and visitors get a slider that works with the keyboard', async ({ page }) => {
  test.skip(!(await page.goto('/').then(() => isDemoBuild(page))), 'demo build only');
  // The bundled demo has no before/after (no genuine matching stock pair exists), so the owner adds
  // one in the demo dashboard — with two plain synthetic images, never unrelated photographs.
  await page.goto('/admin/');
  await page.getByRole('button', { name: /sign in/i }).first().click();
  await page.goto('/admin/#/projects');
  await page.getByRole('link', { name: /Tiled eaves in the rain/ }).first().click();
  await page.locator('#sbe-photos input[type=file]').setInputFiles([
    { name: 'before.png', mimeType: 'image/png', buffer: await solidPng(640, 427, [140, 140, 136]) },
    { name: 'after.png', mimeType: 'image/png', buffer: await solidPng(640, 427, [91, 100, 108]) },
  ]);
  for (const [n, role] of [[2, 'Before'], [3, 'After']] as const) {
    await page.getByLabel(`Describe photo ${n}`).fill(`Test image ${role.toLowerCase()}`);
    await page.locator('#sbe-photos .sbe-image-card').nth(n - 1).getByLabel('Shows').selectOption({ label: role });
  }
  await page.getByRole('button', { name: 'Save photos' }).click();
  await expect(page.getByText('Photos saved')).toBeVisible();
  await page.goto('/projects/tiled-eaves-in-the-rain/', { waitUntil: 'networkidle' });
  const slider = page.getByRole('slider', { name: /Compare before and after/ });
  await expect(slider).toHaveValue('50');
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveValue('52');
  await expect(slider).toHaveAttribute('aria-valuetext', '52% before, 48% after');
});

test('the demo is never indexed and says it is a demo on every page', async ({ page, request }) => {
  test.skip(!(await page.goto('/').then(() => isDemoBuild(page))), 'demo build only');
  for (const path of ['/', '/services/roof-repairs/', '/quote/', '/projects/']) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
    await expect(page.getByRole('note').first()).toContainText('Demo website');
  }
  expect((await request.get('/sitemap.xml')).status()).toBe(404);
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /');
});
