// The pages search engines read. A demo build is never indexed (pages.spec.ts);
// a live build — run these against one with SITE_URL_UNDER_TEST, e.g. the live
// rehearsal — carries canonical addresses, structured data built only from the
// owner's facts, a sitemap and robots.txt.
import { expect, test } from '@playwright/test';
import { isDemoBuild, PROJECTS, SERVICES } from './site';

test.beforeEach(async ({ page }) => {
  const demo = await page.goto('/').then(() => isDemoBuild(page));
  test.skip(demo, 'live build only — the demo is noindex with no canonical, structured data or sitemap (checked in pages.spec.ts)');
});

test('every page has its own title, description and canonical address', async ({ page }) => {
  const seen = new Set<string>();
  for (const path of ['/', '/services/', `/services/${SERVICES[0]}/`, '/about/', '/areas/', '/contact/', '/quote/', '/privacy/']) {
    await page.goto(path);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical, path).toMatch(new RegExp(`${path.replace(/\//g, '\\/')}$`));
    const title = await page.title();
    expect(seen.has(title), `${path}: ${title}`).toBe(false);
    seen.add(title);
    expect(await page.locator('meta[name="description"]').getAttribute('content'), path).toBeTruthy();
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
  }
});

test('structured data names the business from its own facts only', async ({ page }) => {
  await page.goto('/');
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(blocks.length).toBeGreaterThan(0);
  const text = blocks.join('\n');
  expect(text).toMatch(/LocalBusiness|RoofingContractor|HomeAndConstructionBusiness/);
  for (const never of ['aggregateRating', 'review', 'award', 'openingHours']) expect(text).not.toContain(never);
  await page.goto(`/services/${SERVICES[1]}/`);
  expect((await page.locator('script[type="application/ld+json"]').allTextContents()).join('\n')).toContain('Service');
});

test('the sitemap lists the pages, and robots.txt points to it and keeps the dashboard out', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const path of ['/', '/services/', '/about/', '/areas/', '/contact/', '/privacy/', ...SERVICES.map((s) => `/services/${s}/`)]) expect(sitemap).toContain(`${path}</loc>`);
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Sitemap:');
  expect(robots).toMatch(/Disallow: \/admin\//);
  void PROJECTS;
});
