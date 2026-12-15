import { test, expect } from './fixtures';

test.beforeEach(async ({ page }) => { await page.goto('/practice'); });

const nav = (page) => page.getByRole('navigation', { name: 'Practice pages' });

test('sidebar lists every element page', async ({ page }) => {
  for (const name of ['Shadow DOM', 'Iframes', 'Dropdowns', 'Web tables', 'XPath', 'Drag and drop', 'Waits']) {
    await expect(nav(page).getByRole('link', { name, exact: true })).toBeVisible();
  }
});

for (const [name, path] of [
  ['Shadow DOM', '/practice/shadow-dom'],
  ['Iframes', '/practice/iframes'],
  ['Web tables', '/practice/web-tables'],
]) {
  test(`sidebar opens ${name}`, async ({ page }) => {
    await nav(page).getByRole('link', { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(nav(page).getByRole('link', { name, exact: true })).toHaveAttribute('aria-current', 'page');
  });
}

test('framework pages are linked', async ({ page }) => {
  for (const fw of ['Playwright', 'Cypress', 'Selenium']) {
    await expect(nav(page).getByRole('link', { name: new RegExp(fw) }).first()).toBeVisible();
  }
});

test('canonical points at the plain path', async ({ page }) => {
  await page.goto('/practice/xpath?release=2&traps=1');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://corlabs.dev/practice/xpath');
});
