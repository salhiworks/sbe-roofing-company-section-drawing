import { expect, test, type Page } from '@playwright/test';
import { collectErrors, isDemoBuild, PHONE } from './site';

async function openForm(page: Page, query = '') {
  await page.goto('/quote/' + query, { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { level: 2, name: /The roof/ })).toBeVisible();
}

test('from a service to a receipt: four steps, a live request sheet, a review, and an honest receipt', async ({ page }) => {
  const errors = collectErrors(page);
  const demo = await page.goto('/').then(() => isDemoBuild(page));
  await openForm(page);
  await expect(page.getByRole('listitem').filter({ hasText: 'The roof' }).first()).toHaveAttribute('aria-current', 'step');
  const sheet = page.getByRole('complementary', { name: 'Your request so far' });
  await expect(sheet).toContainText('0 of 4 filled in');
  await page.getByRole('radio', { name: /Roof replacement/ }).check();
  await expect(sheet).toContainText('Roof replacement');
  await page.getByRole('radio', { name: 'Semi-detached or terraced house' }).check();
  await page.getByRole('group', { name: 'What is the roof covered with?' }).getByRole('radio', { name: 'Natural slate' }).check();
  await page.getByRole('checkbox', { name: 'It is old and worn' }).check();
  await page.getByRole('checkbox', { name: 'To improve insulation at the same time' }).check();
  await page.getByRole('group', { name: 'What would you like on the new roof?' }).getByRole('radio', { name: 'The same as now' }).check();
  await page.getByLabel('Roughly how large is the roof?').fill('85');
  await expect(sheet).toContainText('It is old and worn, To improve insulation at the same time');
  await expect(sheet).toContainText('85 m²');
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { level: 2, name: /Where/ })).toBeFocused();
  await page.getByLabel('Area or town').fill('Portobello');
  await page.getByLabel(/Postcode/).fill('EH15 1AA');
  await page.getByLabel(/Anything else we should know/).fill('Slates slipping on the rear slope; the front was redone some years ago.');
  await page.getByRole('button', { name: 'Continue' }).click();

  await page.getByLabel('Your name').fill('Rowan Example');
  await page.getByRole('textbox', { name: /^Email/ }).fill('rowan@visitor.example');
  await page.getByRole('radio', { name: 'Email' }).check();
  await expect(sheet).toContainText('Portobello, EH15 1AA');
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { level: 2, name: /Check and send/ })).toBeVisible();
  const review = page.locator('.review');
  await expect(review).toContainText('Roof replacement');
  await expect(review).toContainText('Natural slate');
  await expect(review).toContainText('Portobello, EH15 1AA');
  await expect(page.getByText('This asks for an inspection or a quotation — it is not a booking and not a price.')).toBeVisible();
  await page.getByRole('button', { name: 'Send request' }).click();

  const receipt = page.locator('.receipt');
  await expect(receipt).toBeFocused();
  await expect(receipt.locator('.receipt-reference')).not.toBeEmpty();
  await expect(receipt).toContainText('Nothing is booked unless you accept the quotation.');
  if (demo) {
    await expect(receipt).toContainText('Demo request recorded');
    await expect(receipt).toContainText('Demo request — it was not sent to anyone.');
    await expect(receipt.locator('.receipt-reference')).toHaveText(/^DEMO/);
  } else {
    await expect(receipt).toContainText('Request received');
    await expect(receipt).not.toContainText('Demo');
  }
  // A new, separate request: every answer is cleared.
  await page.getByRole('button', { name: 'Start another request' }).click();
  await expect(page.getByRole('heading', { level: 2, name: /The roof/ })).toBeVisible();
  await expect(page.getByLabel('Roughly how large is the roof?')).toHaveValue('');
  expect(errors).toEqual([]);
});

test('a step cannot be skipped: the problems are listed, linked and the first one focused', async ({ page }) => {
  await openForm(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Choose a service.');
  await expect(page.getByRole('radio', { name: /Roof inspections/ })).toBeFocused();
  await page.getByRole('radio', { name: /Roof inspections/ }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Choose an option.');
  const group = page.getByRole('group', { name: 'What kind of building is it?' });
  await expect(group).toHaveAttribute('aria-describedby', /error/);
  await expect(page.getByRole('radio', { name: 'Detached house' })).toBeFocused();
});

test('water coming in now: the form says to phone as well, with the number', async ({ page }) => {
  await openForm(page, '?service=roof-repairs');
  await expect(page.getByRole('radio', { name: /Roof repairs/ })).toBeChecked();
  await expect(page.getByRole('note').filter({ hasText: 'please phone us as well' })).toHaveCount(0);
  await page.getByRole('group', { name: 'Is water coming in at the moment?' }).getByRole('radio', { name: 'Yes' }).check();
  const notice = page.getByRole('note').filter({ hasText: 'If water is coming in now, please phone us as well as sending this request.' });
  await expect(notice).toBeVisible();
  await expect(notice.getByRole('link', { name: `Call ${PHONE}` })).toHaveAttribute('href', 'tel:01314960732');
  await page.getByRole('group', { name: 'Is water coming in at the moment?' }).getByRole('radio', { name: 'No' }).check();
  await expect(notice).toHaveCount(0);
});

test('contact details: an email or a phone is needed, and a chosen reply method needs its detail', async ({ page }) => {
  await openForm(page, '?service=gutters-and-roofline');
  await page.getByRole('radio', { name: 'Bungalow or cottage' }).check();
  await page.getByRole('checkbox', { name: 'Downpipes' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Area or town').fill('Dalkeith');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Your name').fill('Sam Example');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Enter an email address or a phone number.');
  await page.getByRole('radio', { name: 'Phone call' }).check();
  await page.getByRole('textbox', { name: /^Email/ }).fill('sam@visitor.example');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Add your phone number, or choose another way to contact you.');
  await page.getByRole('textbox', { name: /^Phone/ }).fill('0131 496 0999');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { level: 2, name: /Check and send/ })).toBeVisible();
  await page.getByRole('button', { name: /Change\s*the roof/ }).click();
  await expect(page.getByRole('heading', { level: 2, name: /The roof/ })).toBeFocused();
});

test('the form asks nothing a roofer should not ask: no access codes, alarms, absences, dates or payment', async ({ page }) => {
  for (const slug of ['roof-inspections', 'roof-repairs', 'roof-replacement', 'flat-roofs', 'leadwork-and-chimneys', 'gutters-and-roofline']) {
    await openForm(page, `?service=${slug}`);
    const text = (await page.locator('.quote-step').first().innerText()).toLowerCase();
    for (const banned of ['alarm', 'key safe', 'access code', 'away from home', 'empty', 'card number', 'bank', 'book a date', 'appointment']) expect(text, `${slug}: ${banned}`).not.toContain(banned);
    expect(await page.locator('.quote-step input[type="date"]').count()).toBe(0);
  }
});

test('while the business pauses requests, the form gives way to the phone and email', async ({ page }) => {
  test.skip(!(await page.goto('/').then(() => isDemoBuild(page))), 'demo build only (the live rehearsal covers a paused business)');
  await page.goto('/admin/');
  await page.getByRole('button', { name: /sign in/i }).first().click();
  await page.goto('/admin/#/settings/inquiries');
  const toggle = page.getByRole('switch', { name: 'Take requests online' });
  await expect(toggle).toBeChecked();
  await toggle.click();
  await page.locator('form').filter({ has: toggle }).getByRole('button', { name: /^Save/ }).click();
  await expect(page.getByRole('status').or(page.getByRole('alert')).filter({ hasText: /saved/i }).first()).toBeVisible();
  await page.goto('/quote/', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: 'Online requests are paused' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-live-data', 'updated');
  await expect(page.locator('.quote-main').getByRole('link', { name: PHONE })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue' })).toHaveCount(0);
});
