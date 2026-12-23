// the contact form. messages go to web3forms, which the tests must not really email,
// so these tests answer the post themselves to check both the success and the failure path.
import { expect, test, type Page } from '@playwright/test';
import { hydrated } from './helpers';

async function fill(page: Page) {
  await page.fill('#name', 'Aina');
  await page.fill('#email', 'aina@example.com');
  await page.fill('#subject', 'Internship');
  await page.fill('#message', 'Hello, I would like to talk about an internship.');
}

async function answerPost(page: Page, status: number) {
  const bodies: string[] = [];
  await page.route('https://api.web3forms.com/submit', async (route) => {
    bodies.push(route.request().postData() ?? '');
    return route.fulfill({ status, json: { success: status === 200 } });
  });
  return bodies;
}

test.beforeEach(async ({ page }) => {
  await page.goto('/#contact');
  await hydrated(page, '#contact-form');
});

test('the form posts to web3forms, with a spam trap', async ({ page }) => {
  // without javascript the plain form posts straight to web3forms, so it carries the access key itself
  const form = page.locator('#contact-form');
  await expect(form).toHaveAttribute('action', 'https://api.web3forms.com/submit');
  await expect(form).toHaveAttribute('method', 'POST');
  await expect(form.locator('input[name="access_key"]')).toHaveCount(1);
  // the trap is moved off screen and hidden from screen readers and the tab order
  const trap = form.locator('input[name="botcheck"]');
  await expect(trap).toHaveAttribute('tabindex', '-1');
  await expect(form.locator('p:has(input[name="botcheck"])')).toHaveAttribute('aria-hidden', 'true');
  await expect(form.locator('p:has(input[name="botcheck"])')).toHaveClass(/visually-hidden/);
});

test('keeps and sends what was typed before the code loaded', async ({ page }) => {
  const bodies = await answerPost(page, 200);
  let release: () => void = () => undefined;
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/_astro/*.js', async (route) => {
    await held;
    await route.continue();
  });
  await page.reload({ waitUntil: 'commit' });
  await fill(page);
  release();
  await hydrated(page, '#contact-form');
  await expect(page.locator('#contact-form')).toHaveAttribute('novalidate', '');

  await expect(page.locator('#name')).toHaveValue('Aina');
  await page.locator('#form-submit').click();
  await expect(page.locator('#form-status')).toHaveText('Thanks, Aina! Your message was sent. I will reply soon.');
  expect(bodies).toHaveLength(1);
});

test('shows an error for each field and focuses the first one', async ({ page }) => {
  await page.locator('#form-submit').click();
  await expect(page.locator('#name')).toBeFocused();
  await expect(page.locator('#name')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#name')).toHaveAttribute('aria-describedby', 'name-error');
  await expect(page.locator('#name-error')).toHaveText('Please fill in your name.');
  await expect(page.locator('#email-error')).toHaveText('Please fill in your email.');
  await expect(page.locator('#form-status')).toHaveText('Please fix the highlighted fields.');

  // the error clears as soon as the field is fixed
  await page.fill('#name', 'Aina');
  await expect(page.locator('#name')).not.toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#name-error')).toHaveText('');
});

test('rejects a badly formed email', async ({ page }) => {
  await fill(page);
  await page.fill('#email', 'aina@example');
  await page.locator('#form-submit').click();
  await expect(page.locator('#email')).toBeFocused();
  await expect(page.locator('#email-error')).toContainText('valid email');
});

test('says sent only after the server accepts the message', async ({ page }) => {
  const bodies = await answerPost(page, 200);
  await fill(page);
  await page.locator('#form-submit').click();

  await expect(page.locator('#form-status')).toHaveText('Thanks, Aina! Your message was sent. I will reply soon.');
  await expect(page.locator('#form-status')).toHaveClass(/success/);
  await expect(page.locator('#name')).toHaveValue('');
  const sent = JSON.parse(bodies[0] ?? '{}') as Record<string, string>;
  expect(sent['email']).toBe('aina@example.com');
  expect(sent['subject']).toBe('Portfolio: Internship');
});

test('shows an error, keeps the text and never claims success when sending fails', async ({ page }) => {
  await answerPost(page, 500);
  await fill(page);
  await page.locator('#form-submit').click();

  const status = page.locator('#form-status');
  await expect(status).toHaveClass(/error/);
  await expect(status).toContainText('could not be sent');
  await expect(status).not.toContainText('was sent');
  await expect(page.locator('#message')).toHaveValue(/internship/);
  await expect(page.locator('#form-submit')).toBeEnabled();
});
