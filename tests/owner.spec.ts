// The owner's side, in the demo: the engine's own dashboard at /admin/ (never
// a starter's). A visitor's request reaches the leads, and a change of words
// published in the dashboard reaches the website at once.
import { expect, test } from '@playwright/test';
import { isDemoBuild, recordRequests } from './site';

test.beforeEach(async ({ page }) => {
  test.skip(!(await page.goto('/').then(() => isDemoBuild(page))), 'demo build only (the live rehearsal covers the live dashboard)');
});

test('a request sent on the website arrives in the demo dashboard’s leads', async ({ page }) => {
  await page.goto('/quote/?service=flat-roofs', { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: 'A garage or outbuilding' }).check();
  await page.getByRole('group', { name: 'Is water coming in at the moment?' }).getByRole('radio', { name: 'No' }).check();
  await page.getByRole('radio', { name: 'The whole roof', exact: true }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Area or town').fill('Corstorphine');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Fill in fictional sample details' }).click();
  const name = await page.getByLabel('Your name').inputValue();
  expect(name).not.toBe('');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Send request' }).click();
  const reference = (await page.locator('.receipt-reference').innerText()).trim();
  expect(reference).toMatch(/^DEMO/);

  await page.goto('/admin/');
  await page.getByRole('button', { name: /sign in/i }).first().click();
  await page.goto('/admin/#/leads');
  const lead = page.getByRole('link', { name: new RegExp(name) }).first();
  await expect(lead).toBeVisible();
  await expect(lead).toContainText('Flat roofs');
  await lead.click();
  await expect(page.getByText(reference).first()).toBeVisible();
  await expect(page.getByText('Corstorphine').first()).toBeVisible();
});

test('the owner edits the headline and the accent, publishes, and the website shows them at once', async ({ page }) => {
  await page.goto('/admin/');
  await page.getByRole('button', { name: /sign in/i }).first().click();
  await page.goto('/admin/#/website');
  await page.getByRole('link', { name: 'Brand' }).first().click();
  await page.getByText('Lead blue', { exact: true }).click();
  await page.getByRole('link', { name: 'Home page — top' }).first().click();
  const headline = page.getByLabel('Headline', { exact: true });
  await headline.fill('Slate roofs, *looked after properly.*');
  await page.getByRole('button', { name: 'Save draft' }).click();
  await expect(page.getByText(/Draft saved/).first()).toBeVisible();
  await page.getByRole('button', { name: 'Publish' }).click();
  const confirm = page.getByRole('alertdialog', { name: /Publish your changes/ });
  await confirm.getByRole('button', { name: 'Publish' }).click();
  await expect(confirm).toBeHidden();
  await expect(page.getByText(/Published now/).first()).toBeVisible();
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('data-live-data', 'updated');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Slate roofs, looked after properly.');
  await expect(page.locator('.hero-title em')).toHaveText('looked after properly.');
  // The approved accent reaches buttons and links.
  expect(await page.locator('.site').evaluate((el) => getComputedStyle(el).getPropertyValue('--accent').trim())).toBe('#2e5269');
});

test('the demo, website and dashboard, never contacts Supabase or Resend — or any other site', async ({ page, baseURL }) => {
  const urls = recordRequests(page);
  for (const path of ['/', '/services/roof-repairs/', '/projects/', '/quote/?service=roof-inspections']) await page.goto(path, { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: 'Detached house' }).check();
  await page.getByRole('radio', { name: 'A general check of its condition' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Area or town').fill('Leith');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Fill in fictional sample details' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Send request' }).click();
  await expect(page.locator('.receipt')).toBeVisible();
  await page.goto('/admin/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /sign in/i }).first().click();
  for (const hash of ['#/leads', '#/website', '#/settings/email']) {
    await page.goto('/admin/' + hash, { waitUntil: 'networkidle' });
  }
  const origin = new URL(baseURL!).origin;
  expect(urls.filter((u) => /supabase\.co|resend\.(com|dev)/.test(u))).toEqual([]);
  expect(urls.filter((u) => !u.startsWith(origin) && !u.startsWith('data:') && !u.startsWith('blob:'))).toEqual([]);
});
