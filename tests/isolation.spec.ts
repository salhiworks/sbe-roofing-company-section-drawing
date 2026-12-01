import { expect, test } from '@playwright/test';
import { PAGES, recordRequests } from './site';

// The demo runs entirely in the browser: no request ever leaves for Supabase,
// Resend or any other host — not on any page, not while sending a request,
// not in any section of the demo dashboard. (owner.spec.ts checks a shorter
// path; this one walks every page.)
test('the demo never contacts Supabase, Resend or any third-party host, on any page or dashboard section', async ({ page, baseURL }) => {
  test.skip(!!process.env.SITE_URL_UNDER_TEST, 'a live build talks to its own backend by design');
  test.setTimeout(90_000);
  const urls = recordRequests(page);
  for (const path of [...PAGES, '/no-such-page/']) await page.goto(path, { waitUntil: 'networkidle' });
  await page.goto('/quote/?service=roof-inspections', { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: 'Detached house' }).check();
  await page.getByRole('radio', { name: 'A general check of its condition' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Area or town').fill('Leith');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Your name').fill('Iso Example');
  await page.getByRole('textbox', { name: /^Email/ }).fill('iso@visitor.example');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Send request' }).click();
  await expect(page.locator('.receipt')).toBeVisible();
  await page.goto('/admin/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /sign in/i }).first().click();
  await page.getByRole('button', { name: 'Sign out' }).first().waitFor();
  for (const hash of ['#/leads', '#/website', '#/services', '#/projects', '#/settings', '#/settings/email']) {
    await page.goto(`/admin/${hash}`, { waitUntil: 'networkidle' });
  }
  const origin = new URL(baseURL!).origin;
  expect(urls.filter((u) => /supabase|resend/i.test(u)), 'Supabase or Resend').toEqual([]);
  expect(urls.filter((u) => !u.startsWith(origin) && !u.startsWith('data:') && !u.startsWith('blob:')), 'any other host').toEqual([]);
});
